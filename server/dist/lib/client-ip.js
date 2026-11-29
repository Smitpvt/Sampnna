"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TRUSTED_SERVER_KEY = exports.CLIENT_IP_HEADER = exports.PROXY_SECRET_HEADER = void 0;
exports.hasValidProxySecret = hasValidProxySecret;
exports.resolveClientIp = resolveClientIp;
exports.resolvedClientIp = resolvedClientIp;
exports.trustedProxy = trustedProxy;
const node_crypto_1 = require("node:crypto");
const node_net_1 = require("node:net");
const http_1 = require("./http");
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
exports.PROXY_SECRET_HEADER = "x-sampann-proxy-secret";
exports.CLIENT_IP_HEADER = "x-sampann-client-ip";
/** Rate-limit key for trusted server-side (SSR) fetches that carry no visitor IP. */
exports.TRUSTED_SERVER_KEY = "trusted-proxy-server";
const resolved = new WeakMap();
const digest = (value) => (0, node_crypto_1.createHash)("sha256").update(value).digest();
function hasValidProxySecret(req, secret) {
    if (!secret)
        return false;
    const sent = req.headers[exports.PROXY_SECRET_HEADER];
    if (typeof sent !== "string" || sent.length === 0)
        return false;
    return (0, node_crypto_1.timingSafeEqual)(digest(sent), digest(secret));
}
function headerIp(req) {
    const value = req.headers[exports.CLIENT_IP_HEADER];
    if (typeof value !== "string")
        return null;
    const ip = value.trim();
    return (0, node_net_1.isIP)(ip) ? ip : null;
}
function resolveClientIp(req, secret) {
    if (hasValidProxySecret(req, secret)) {
        return { ip: headerIp(req) ?? exports.TRUSTED_SERVER_KEY, trusted: true };
    }
    return { ip: req.socket.remoteAddress || "unknown", trusted: false };
}
function resolvedClientIp(req) {
    return resolved.get(req)?.ip ?? req.socket.remoteAddress ?? "unknown";
}
/**
 * Resolves the client IP for every request and, when `requireProxy` is on
 * (production), rejects /api calls that did not come through the Next.js proxy.
 * Health checks stay open for the hosting platform.
 */
function trustedProxy(options) {
    return (req, res, next) => {
        const result = resolveClientIp(req, options.secret);
        resolved.set(req, result);
        const isHealth = req.path === "/health" || req.path === "/api/health";
        if (options.requireProxy && !result.trusted && !isHealth) {
            return (0, http_1.sendFail)(res, 403, "forbidden", "Direct API access is not allowed.");
        }
        next();
    };
}
