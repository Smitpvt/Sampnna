import cors from "cors";
import express from "express";
import { type ServerEnv, loadEnv } from "./config/env";
import { trustedProxy } from "./lib/client-ip";
import { errorHandler } from "./middleware/error.middleware";
import apiRouter from "./routes";

export function createApp(env: ServerEnv = loadEnv()) {
  const app = express();

  // Never derive the client IP from X-Forwarded-For: see lib/client-ip.ts.
  app.set("trust proxy", false);
  app.disable("x-powered-by");

  // Browsers reach the API through the same-origin Next.js `/api` rewrite, so CORS
  // is only a fallback for local development. No cookies are used: no credentials.
  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow requests with no origin (such as server-to-server, health-check probes, or curl)
        if (!origin) {
          return callback(null, true);
        }
        if (env.corsOrigins.includes(origin)) {
          return callback(null, true);
        }
        // Disallowed origin: deny by omitting CORS response headers
        return callback(null, false);
      },
      methods: ["GET", "POST"],
      credentials: false,
    }),
  );

  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    // JSON only: nothing from the API may load scripts, styles or be framed.
    res.setHeader("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
    res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
    if (env.isProduction) {
      res.setHeader("Strict-Transport-Security", "max-age=31536000");
    }
    next();
  });

  app.use(trustedProxy({ secret: env.proxySecret, requireProxy: env.requireProxy }));

  app.use(express.json({ limit: "16kb" }));

  app.get("/", (_req, res) => {
    res.status(200).json({
      status: env.problems?.length ? "attention_required" : "ok",
      name: "Sampann Resort & Restaurant API",
      health: "/health",
      api: "/api",
      ...(env.problems?.length ? { configNotice: env.problems } : {}),
    });
  });

  app.get("/health", (_req, res) => {
    if (env.problems?.length) {
      return res.status(200).json({
        status: "attention_required",
        message: "Sampann API is running, but some production environment variables need attention.",
        missingVariables: env.problems,
      });
    }
    res.status(200).json({ status: "ok", message: "Sampann API is healthy" });
  });

  // Guard API routes if database is missing
  app.use("/api", (req, res, next) => {
    if (env.problems?.length && req.path !== "/health") {
      return res.status(503).json({
        error: "configuration_error",
        message: "API service is temporarily waiting for environment setup.",
        missing: env.problems,
      });
    }
    next();
  }, apiRouter);

  app.use(errorHandler);

  return app;
}
