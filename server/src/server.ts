import path from "node:path";
import { createApp } from "./app";
import { loadEnv } from "./config/env";
import { logger } from "./lib/logger";

// In development, load .env files if dotenv is available.
// In production (Hostinger, Render), environment variables are injected directly by the platform.
if (process.env.NODE_ENV !== "production") {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const dotenv = require("dotenv");
    dotenv.config({ path: path.resolve(__dirname, "../.env") });
    dotenv.config({ path: path.resolve(__dirname, "../../.env") });
    dotenv.config({ path: path.resolve(process.cwd(), ".env") });
    dotenv.config({ path: path.resolve(process.cwd(), "server/.env") });
    dotenv.config();
  } catch {
    // Graceful fallback if dotenv is not present in runtime environment
  }
}

const env = loadEnv();
if (env.problems && env.problems.length > 0) {
  for (const problem of env.problems) {
    logger.warn("environment_warning", { problem });
    console.warn(`[CONFIG WARNING] ${problem}`);
  }
}

// Last-resort safety nets. Route handlers are wrapped (lib/async-handler.ts), so
// these should never fire; if one does, log it instead of dying silently.
process.on("unhandledRejection", (reason) => {
  logger.error("unhandled_rejection", reason);
});

const app = createApp(env);
const PORT = env.port;

const server =
  typeof PORT === "number"
    ? app.listen(PORT, "0.0.0.0", () => {
        logger.info("server_started", { port: PORT, host: "0.0.0.0", env: process.env.NODE_ENV || "development" });
        console.log(`> Sampanna API server listening on http://0.0.0.0:${PORT}`);
      })
    : app.listen(PORT, () => {
        logger.info("server_started", { socket: PORT, env: process.env.NODE_ENV || "development" });
        console.log(`> Sampanna API server listening on socket: ${PORT}`);
      });

export { app, server };
export default app;

process.on("uncaughtException", (err) => {
  // Process state is unknown after a synchronous crash: stop accepting traffic and exit
  // so the platform restarts a clean instance.
  logger.error("uncaught_exception", err);
  server.close(() => process.exit(1));
  setTimeout(() => process.exit(1), 10_000).unref();
});

process.on("SIGTERM", () => {
  logger.info("sigterm_received");
  server.close(() => {
    process.exit(0);
  });
});

process.on("SIGINT", () => {
  logger.info("sigint_received");
  server.close(() => {
    process.exit(0);
  });
});
