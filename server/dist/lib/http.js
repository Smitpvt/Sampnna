"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendOk = sendOk;
exports.sendFail = sendFail;
exports.getClientIp = getClientIp;
exports.hashIp = hashIp;
const node_crypto_1 = require("node:crypto");
const env_1 = require("../config/env");
const client_ip_1 = require("./client-ip");
function sendOk(res, data, status = 200, headers) {
    if (headers) {
        for (const [key, value] of Object.entries(headers)) {
            res.setHeader(key, value);
        }
    }
    return res.status(status).json({ ok: true, data });
}
function sendFail(res, status, code, message, fields, headers) {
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
function getClientIp(req) {
    return (0, client_ip_1.resolvedClientIp)(req);
}
/**
 * Salted hash so rate limiting works without storing raw IPs.
 * In production, RATE_LIMIT_SALT must be explicitly set to a high-entropy secret
 * (also enforced at startup by config/env.ts).
 * In development / test, a fixed development salt is used if unspecified.
 */
function hashIp(ip) {
    const isProduction = (0, env_1.isProductionEnv)();
    const salt = process.env.RATE_LIMIT_SALT?.trim();
    if (isProduction && (!salt || salt === "sampann" || salt.length < env_1.MIN_SALT_LENGTH)) {
        throw new Error("Configuration error: RATE_LIMIT_SALT must be configured with a strong secret (at least 16 characters) in production.");
    }
    const activeSalt = salt || "dev_rate_limit_salt_only";
    return (0, node_crypto_1.createHash)("sha256").update(`${activeSalt}:${ip}`).digest("hex");
}
