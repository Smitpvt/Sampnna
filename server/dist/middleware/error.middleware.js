"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = errorHandler;
const http_1 = require("../lib/http");
const logger_1 = require("../lib/logger");
function errorHandler(err, _req, res, next) {
    logger_1.logger.error("unhandled_server_error", err);
    // A response already in flight can't be replaced: let Express close the connection.
    if (res.headersSent)
        return next(err);
    return (0, http_1.sendFail)(res, 500, "internal_error", "An unexpected server error occurred.");
}
