import { createHash } from "node:crypto";
import type { Request, Response } from "express";
import { MIN_SALT_LENGTH, isProductionEnv } from "../config/env";
import { resolvedClientIp } from "./client-ip";
import type { FieldErrors } from "./validation";

export type ApiError = { code: string; message: string; fields?: FieldErrors };
export type ApiResponse<T> = { ok: true; data: T } | { ok: false; error: ApiError };

export function sendOk<T>(res: Response, data: T, status = 200, headers?: Record<string, string>) {
  if (headers) {
    for (const [key, value] of Object.entries(headers)) {
      res.setHeader(key, value);
    }
  }
  return res.status(status).json({ ok: true, data });
}

export function sendFail(
  res: Response,
  status: number,
  code: string,
  message: string,
  fields?: FieldErrors,
  headers?: Record<string, string>,
) {
  res.setHeader("Cache-Control", "no-store");
  if (headers) {
    for (const [key, value] of Object.entries(headers)) {
      res.setHeader(key, value);
    }
  }
  return res.status(status).json({
    ok: false,
    error: { code, message, ...(fields ? { fields } : {}) },
  });
}

/**
 * The client IP resolved by the `trustedProxy` middleware (see lib/client-ip.ts).
 * X-Forwarded-For / X-Real-IP are never read: any caller can set them.
 */
export function getClientIp(req: Request): string {
  return resolvedClientIp(req);
}

/**
 * Salted hash so rate limiting works without storing raw IPs.
 * In production, RATE_LIMIT_SALT must be explicitly set to a high-entropy secret
 * (also enforced at startup by config/env.ts).
 * In development / test, a fixed development salt is used if unspecified.
 */
export function hashIp(ip: string): string {
  const isProduction = isProductionEnv();
  const salt = process.env.RATE_LIMIT_SALT?.trim();

  if (isProduction && (!salt || salt === "sampann" || salt.length < MIN_SALT_LENGTH)) {
    throw new Error(
      "Configuration error: RATE_LIMIT_SALT must be configured with a strong secret (at least 16 characters) in production.",
    );
  }

  const activeSalt = salt || "dev_rate_limit_salt_only";
  return createHash("sha256").update(`${activeSalt}:${ip}`).digest("hex");
}

