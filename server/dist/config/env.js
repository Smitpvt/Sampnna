"use strict";
/**
 * Server environment, validated once at startup. In production a missing or
 * weak secret stops the process before it accepts traffic (on Render a failed
 * deploy keeps the previous version serving) instead of failing per request.
 *
 * Error messages name variables only — never their values.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.EnvError = exports.MIN_PROXY_SECRET_LENGTH = exports.MIN_SALT_LENGTH = void 0;
exports.isProductionEnv = isProductionEnv;
exports.loadEnv = loadEnv;
/** Production = NODE_ENV=production, or running on Render (which sets RENDER=true). */
function isProductionEnv(env = process.env) {
    return env.NODE_ENV === "production" || env.RENDER === "true";
}
/** Values that are public (examples, old defaults) and so never acceptable as a production secret. */
const KNOWN_WEAK_SECRETS = new Set(["sampann", "dev_rate_limit_salt_only", "changeme", "change-me", "secret"]);
exports.MIN_SALT_LENGTH = 16;
exports.MIN_PROXY_SECRET_LENGTH = 32;
class EnvError extends Error {
    problems;
    constructor(problems) {
        super(`Invalid server environment: ${problems.join(" ")}`);
        this.problems = problems;
        this.name = "EnvError";
    }
}
exports.EnvError = EnvError;
function loadEnv(env = process.env) {
    const isProduction = isProductionEnv(env);
    const problems = [];
    const salt = env.RATE_LIMIT_SALT?.trim() ?? "";
    if (isProduction) {
        if (!salt)
            problems.push("RATE_LIMIT_SALT is required in production.");
        else if (salt.length < exports.MIN_SALT_LENGTH || KNOWN_WEAK_SECRETS.has(salt.toLowerCase())) {
            problems.push(`RATE_LIMIT_SALT must be a random secret of at least ${exports.MIN_SALT_LENGTH} characters (32+ recommended).`);
        }
        if (!env.DATABASE_URL?.trim())
            problems.push("DATABASE_URL is required in production.");
    }
    const proxySecret = env.PROXY_SHARED_SECRET?.trim() || null;
    if (isProduction && !proxySecret) {
        problems.push("PROXY_SHARED_SECRET is required in production (the same value must be set on the Next.js host).");
    }
    if (proxySecret && (proxySecret.length < exports.MIN_PROXY_SECRET_LENGTH || KNOWN_WEAK_SECRETS.has(proxySecret.toLowerCase()))) {
        problems.push(`PROXY_SHARED_SECRET must be a random secret of at least ${exports.MIN_PROXY_SECRET_LENGTH} characters.`);
    }
    // Default to 3000 in production (standard for Hostinger/Cloud reverse proxies), 5000 in dev
    let port = isProduction ? 3000 : 5000;
    if (env.PORT) {
        const num = Number(env.PORT);
        if (Number.isInteger(num) && num >= 1 && num <= 65535) {
            port = num;
        }
        else if (typeof env.PORT === "string" && env.PORT.trim().length > 0) {
            // Support Unix domain sockets or named pipes passed by Phusion Passenger / hosting platforms
            port = env.PORT.trim();
        }
        else {
            problems.push("PORT must be an integer between 1 and 65535 or a valid socket path.");
        }
    }
    const corsOrigins = env.CORS_ORIGIN
        ? env.CORS_ORIGIN.split(",")
            .map((o) => o.trim())
            .filter((o) => o.length > 0 && o !== "*")
        : [
            "https://sampannalibaug.com",
            "https://www.sampannalibaug.com",
            "http://localhost:3000",
            "http://127.0.0.1:3000",
        ];
    return {
        isProduction,
        port,
        corsOrigins,
        proxySecret,
        requireProxy: isProduction && !problems.some((p) => p.includes("PROXY_SHARED_SECRET")),
        problems: problems.length > 0 ? problems : undefined,
    };
}
