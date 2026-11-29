import dotenv from "dotenv";
import { createApp } from "./app";
import { EnvError, loadEnv } from "./config/env";
import { logger } from "./lib/logger";

dotenv.config();

// Fail fast: refuse to start with a missing or weak production secret.
let env;
try {
  env = loadEnv();
} catch (err) {
  if (err instanceof EnvError) {
    for (const problem of err.problems) logger.error("invalid_environment", new Error(problem));
  } else {
    logger.error("invalid_environment", err);
  }
  process.exit(1);
}

// Last-resort safety nets. Route handlers are wrapped (lib/async-handler.ts), so
// these should never fire; if one does, log it instead of dying silently.
process.on("unhandledRejection", (reason) => {
  logger.error("unhandled_rejection", reason);
});

const app = createApp(env);
const PORT = env.port;

const server = app.listen(PORT, () => {
  logger.info("server_started", { port: PORT, env: process.env.NODE_ENV || "development" });
  console.log(`> Sampanna API server listening on ${typeof PORT === "number" ? `http://localhost:${PORT}` : PORT}`);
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
