import type { NextFunction, Request, Response } from "express";
import { sendFail } from "../lib/http";
import { logger } from "../lib/logger";

export function errorHandler(err: unknown, _req: Request, res: Response, next: NextFunction) {
  logger.error("unhandled_server_error", err);
  // A response already in flight can't be replaced: let Express close the connection.
  if (res.headersSent) return next(err);
  return sendFail(res, 500, "internal_error", "An unexpected server error occurred.");
}
