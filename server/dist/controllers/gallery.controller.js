"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleGetGallery = handleGetGallery;
const zod_1 = require("zod");
const http_1 = require("../lib/http");
const logger_1 = require("../lib/logger");
const gallery_service_1 = require("../services/gallery.service");
const querySchema = zod_1.z.object({
    category: zod_1.z.enum(["FOOD", "DRINKS", "AMBIENCE", "KITCHEN"]).optional(),
});
async function handleGetGallery(req, res) {
    // `?category=a&category=b` arrives as an array and `?category[x]=1` as an object:
    // only a single string is a valid category.
    const value = req.query.category;
    if (value !== undefined && typeof value !== "string") {
        return (0, http_1.sendFail)(res, 400, "invalid_category", "Unknown gallery category.");
    }
    const parsed = querySchema.safeParse({ category: value?.toUpperCase() || undefined });
    if (!parsed.success) {
        return (0, http_1.sendFail)(res, 400, "invalid_category", "Unknown gallery category.");
    }
    try {
        const images = await (0, gallery_service_1.getGalleryImages)(parsed.data.category);
        return (0, http_1.sendOk)(res, images, 200, { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600" });
    }
    catch (err) {
        logger_1.logger.error("api_gallery_failed", err);
        return (0, http_1.sendFail)(res, 500, "server_error", "Could not load the gallery.");
    }
}
