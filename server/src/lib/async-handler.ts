import type { NextFunction, Request, RequestHandler, Response } from "express";

/**
 * Express 4 does not catch rejected promises from async route handlers: the
 * rejection becomes an unhandledRejection, the request hangs and Node may exit.
 * Wrap every async handler so any throw or rejection reaches the error middleware
 * and the client gets a proper error response instead.
 */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => unknown,
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve()
      .then(() => fn(req, res, next))
      .catch(next);
  };
}
