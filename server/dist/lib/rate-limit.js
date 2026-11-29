"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MIN_FILL_MS = void 0;
exports.burstLimit = burstLimit;
/**
 * Two-layer rate limiting for public forms:
 *  1. In-memory sliding window — cheap burst protection.
 *  2. Database count of recent submissions by hashed IP — durable across restarts.
 */
const buckets = new Map();
function burstLimit(key, limit, windowMs) {
    const now = Date.now();
    const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
    if (hits.length >= limit) {
        buckets.set(key, hits);
        return { allowed: false, retryAfter: Math.ceil((windowMs - (now - hits[0])) / 1000) };
    }
    hits.push(now);
    buckets.set(key, hits);
    if (buckets.size > 5000) {
        for (const [k, v] of buckets)
            if (!v.some((t) => now - t < windowMs))
                buckets.delete(k);
    }
    return { allowed: true, retryAfter: 0 };
}
/** Forms submitted faster than a person could type are treated as bots. */
exports.MIN_FILL_MS = 2500;
