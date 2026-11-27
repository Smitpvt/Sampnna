import { createHash, timingSafeEqual } from "node:crypto";
import { isIP } from "node:net";
import type { NextFunction, Request, Response } from "express";
import { sendFail } from "./http";

/**
 * Deployment: browser → Vercel (Next.js) → `/api/*` rewrite → Render (Express).
 *
 * Express does NOT trust X-Forwarded-For (`trust proxy` is off): Render is
 * publicly reachable, so anyone can send that header straight to it, and the
 * proxy hops in front of the app can't be verified from here. Instead, the
 * Next.js proxy (client/src/proxy.ts), which runs on Vercel, sends:
 *   - PROXY_SECRET_HEADER: a shared secret only Vercel and Render know, and
 *   - CLIENT_IP_HEADER:    the visitor IP as Vercel reports it.
 * The client IP header is honoured only when the secret matches.
 * Requests without the secret (direct callers) are keyed by their TCP peer
 * address and, in production, rejected from /api.
 */
export const PROXY_SECRET_HEADER = "x-sampann-proxy-secret";
export const CLIENT_IP_HEADER = "x-sampann-client-ip";

/** Rate-limit key for trusted server-side (SSR) fetches that carry no visitor IP. */
export const TRUSTED_SERVER_KEY = "trusted-proxy-server";

const resolved = new WeakMap<Request, { ip: string; trusted: boolean }>();

const digest = (value: string) => createHash("sha256").update(value).digest();

export function hasValidProxySecret(req: Request, secret: string | null): boolean {
  if (!secret) return false;
  const sent = req.headers[PROXY_SECRET_HEADER];
  if (typeof sent !== "string" || sent.length === 0) return false;
  return timingSafeEqual(digest(sent), digest(secret));
}

function headerIp(req: Request): string | null {
  const value = req.headers[CLIENT_IP_HEADER];
  if (typeof value !== "string") return null;
  const ip = value.trim();
  return isIP(ip) ? ip : null;
}

export function resolveClientIp(req: Request, secret: string | null): { ip: string; trusted: boolean } {
  if (hasValidProxySecret(req, secret)) {
    return { ip: headerIp(req) ?? TRUSTED_SERVER_KEY, trusted: true };
  }
  return { ip: req.socket.remoteAddress || "unknown", trusted: false };
}

export function resolvedClientIp(req: Request): string {
  return resolved.get(req)?.ip ?? req.socket.remoteAddress ?? "unknown";
}

/**
 * Resolves the client IP for every request and, when `requireProxy` is on
 * (production), rejects /api calls that did not come through the Next.js proxy.
 * Health checks stay open for the hosting platform.
 */
export function trustedProxy(options: { secret: string | null; requireProxy: boolean }) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = resolveClientIp(req, options.secret);
    resolved.set(req, result);

    const isHealth = req.path === "/health" || req.path === "/api/health";
    if (options.requireProxy && !result.trusted && !isHealth) {
      return sendFail(res, 403, "forbidden", "Direct API access is not allowed.");
    }
    next();
  };
}
