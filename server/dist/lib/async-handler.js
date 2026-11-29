"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.asyncHandler = asyncHandler;
/**
 * Express 4 does not catch rejected promises from async route handlers: the
 * rejection becomes an unhandledRejection, the request hangs and Node may exit.
 * Wrap every async handler so any throw or rejection reaches the error middleware
 * and the client gets a proper error response instead.
 */
function asyncHandler(fn) {
    return (req, res, next) => {
        Promise.resolve()
            .then(() => fn(req, res, next))
            .catch(next);
    };
}
