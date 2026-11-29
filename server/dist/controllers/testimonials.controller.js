"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleGetTestimonials = handleGetTestimonials;
const http_1 = require("../lib/http");
const logger_1 = require("../lib/logger");
const reviews_service_1 = require("../services/reviews.service");
async function handleGetTestimonials(_req, res) {
    try {
        const testimonials = await (0, reviews_service_1.getPublishedTestimonials)();
        return (0, http_1.sendOk)(res, { testimonials }, 200, { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600" });
    }
    catch (err) {
        logger_1.logger.error("api_testimonials_failed", err);
        return (0, http_1.sendFail)(res, 500, "server_error", "Could not load reviews.");
    }
}
