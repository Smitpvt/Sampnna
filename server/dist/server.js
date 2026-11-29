"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.server = exports.app = void 0;
const node_path_1 = __importDefault(require("node:path"));
const app_1 = require("./app");
const env_1 = require("./config/env");
const logger_1 = require("./lib/logger");
// In development, load .env files if dotenv is available.
// In production (Hostinger, Render), environment variables are injected directly by the platform.
if (process.env.NODE_ENV !== "production") {
    try {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const dotenv = require("dotenv");
        dotenv.config({ path: node_path_1.default.resolve(__dirname, "../.env") });
        dotenv.config({ path: node_path_1.default.resolve(__dirname, "../../.env") });
        dotenv.config({ path: node_path_1.default.resolve(process.cwd(), ".env") });
        dotenv.config({ path: node_path_1.default.resolve(process.cwd(), "server/.env") });
        dotenv.config();
    }
    catch {
        // Graceful fallback if dotenv is not present in runtime environment
    }
}
const env = (0, env_1.loadEnv)();
if (env.problems && env.problems.length > 0) {
    for (const problem of env.problems) {
        logger_1.logger.warn("environment_warning", { problem });
        console.warn(`[CONFIG WARNING] ${problem}`);
    }
}
// Last-resort safety nets. Route handlers are wrapped (lib/async-handler.ts), so
// these should never fire; if one does, log it instead of dying silently.
process.on("unhandledRejection", (reason) => {
    logger_1.logger.error("unhandled_rejection", reason);
});
const app = (0, app_1.createApp)(env);
exports.app = app;
const PORT = env.port;
const server = typeof PORT === "number"
    ? app.listen(PORT, "0.0.0.0", () => {
        logger_1.logger.info("server_started", { port: PORT, host: "0.0.0.0", env: process.env.NODE_ENV || "development" });
        console.log(`> Sampanna API server listening on http://0.0.0.0:${PORT}`);
    })
    : app.listen(PORT, () => {
        logger_1.logger.info("server_started", { socket: PORT, env: process.env.NODE_ENV || "development" });
        console.log(`> Sampanna API server listening on socket: ${PORT}`);
    });
exports.server = server;
exports.default = app;
process.on("uncaughtException", (err) => {
    // Process state is unknown after a synchronous crash: stop accepting traffic and exit
    // so the platform restarts a clean instance.
    logger_1.logger.error("uncaught_exception", err);
    server.close(() => process.exit(1));
    setTimeout(() => process.exit(1), 10_000).unref();
});
process.on("SIGTERM", () => {
    logger_1.logger.info("sigterm_received");
    server.close(() => {
        process.exit(0);
    });
});
process.on("SIGINT", () => {
    logger_1.logger.info("sigint_received");
    server.close(() => {
        process.exit(0);
    });
});
