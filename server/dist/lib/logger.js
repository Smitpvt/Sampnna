"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = void 0;
/**
 * Structured, PII-free logging. Pass identifiers and counts only — never
 * names, emails, phone numbers, message bodies, IPs or secrets.
 */
function write(level, event, meta = {}) {
    const line = JSON.stringify({ level, event, ...meta, at: new Date().toISOString() });
    if (level === "error")
        console.error(line);
    else if (level === "warn")
        console.warn(line);
    else
        console.info(line);
}
exports.logger = {
    info: (event, meta) => write("info", event, meta),
    warn: (event, meta) => write("warn", event, meta),
    error: (event, err, meta) => write("error", event, { ...meta, error: err instanceof Error ? `${err.name}: ${err.message}` : "unknown" }),
};
