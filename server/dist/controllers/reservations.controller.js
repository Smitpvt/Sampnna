"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleCreateReservation = handleCreateReservation;
const http_1 = require("../lib/http");
const logger_1 = require("../lib/logger");
const rate_limit_1 = require("../lib/rate-limit");
const validation_1 = require("../lib/validation");
const submissions_service_1 = require("../services/submissions.service");
async function handleCreateReservation(req, res) {
    const ipHash = (0, http_1.hashIp)((0, http_1.getClientIp)(req));
    const burst = (0, rate_limit_1.burstLimit)(`reservation:${ipHash}`, 6, 60_000);
    if (!burst.allowed) {
        return (0, http_1.sendFail)(res, 429, "rate_limited", "Too many attempts. Please wait a minute and try again.", undefined, { "Retry-After": String(burst.retryAfter) });
    }
    const probe = req.body;
    if ((typeof probe?.website === "string" && probe.website.length > 0) ||
        Date.now() - Number(probe?.startedAt) < rate_limit_1.MIN_FILL_MS) {
        logger_1.logger.warn("reservation_spam_blocked");
        return (0, http_1.sendOk)(res, { id: "received", status: "PENDING" }, 202);
    }
    const parsed = validation_1.reservationSchema.safeParse(req.body);
    if (!parsed.success) {
        return (0, http_1.sendFail)(res, 422, "validation_failed", "Please check the highlighted fields.", (0, validation_1.fieldErrors)(parsed.error));
    }
    try {
        const recent = await (0, submissions_service_1.recentSubmissionCount)("reservation", ipHash);
        if (recent.limited) {
            return (0, http_1.sendFail)(res, 429, "rate_limited", "We've received several requests from you recently. Please call us instead.");
        }
        const result = await (0, submissions_service_1.createReservationRequest)(parsed.data, ipHash);
        logger_1.logger.info(result.duplicate ? "reservation_duplicate" : "reservation_created", { id: result.id });
        // Same public response for new and duplicate requests, so nobody can learn from it
        // whether a given email already has a booking for a slot, or that booking's status.
        return (0, http_1.sendOk)(res, (0, submissions_service_1.publicReservationReceipt)(result), 201);
    }
    catch (err) {
        logger_1.logger.error("reservation_save_failed", err);
        return (0, http_1.sendFail)(res, 500, "server_error", "Something went wrong on our side. Please try again, or call us.");
    }
}
