"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleGetMenu = handleGetMenu;
exports.handleListCategories = handleListCategories;
exports.handleGetCategoryBySlug = handleGetCategoryBySlug;
exports.handleGetFeaturedDishes = handleGetFeaturedDishes;
exports.handleSearchDishes = handleSearchDishes;
const zod_1 = require("zod");
const http_1 = require("../lib/http");
const logger_1 = require("../lib/logger");
const rate_limit_1 = require("../lib/rate-limit");
const menu_service_1 = require("../services/menu.service");
const searchQuery = zod_1.z.object({
    q: zod_1.z.string().trim().min(2, "Search needs at least 2 characters.").max(60),
});
async function handleGetMenu(_req, res) {
    try {
        const menu = await (0, menu_service_1.getMenu)();
        return (0, http_1.sendOk)(res, menu, 200, { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600" });
    }
    catch (err) {
        logger_1.logger.error("api_menu_failed", err);
        return (0, http_1.sendFail)(res, 500, "server_error", "Could not load the menu.");
    }
}
async function handleListCategories(_req, res) {
    try {
        const categories = await (0, menu_service_1.listCategories)();
        return (0, http_1.sendOk)(res, categories, 200, { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600" });
    }
    catch (err) {
        logger_1.logger.error("api_categories_failed", err);
        return (0, http_1.sendFail)(res, 500, "server_error", "Could not load categories.");
    }
}
async function handleGetCategoryBySlug(req, res) {
    const slug = Array.isArray(req.params.slug) ? req.params.slug[0] : req.params.slug;
    if (!slug || !/^[a-z0-9-]{1,80}$/.test(slug)) {
        return (0, http_1.sendFail)(res, 400, "invalid_slug", "Invalid category.");
    }
    try {
        const category = await (0, menu_service_1.getCategoryBySlug)(slug);
        if (!category) {
            return (0, http_1.sendFail)(res, 404, "not_found", "Category not found.");
        }
        return (0, http_1.sendOk)(res, category, 200, { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600" });
    }
    catch (err) {
        logger_1.logger.error("api_category_failed", err);
        return (0, http_1.sendFail)(res, 500, "server_error", "Could not load this category.");
    }
}
async function handleGetFeaturedDishes(_req, res) {
    try {
        const featured = await (0, menu_service_1.getFeaturedDishes)();
        return (0, http_1.sendOk)(res, featured, 200, { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600" });
    }
    catch (err) {
        logger_1.logger.error("api_featured_failed", err);
        return (0, http_1.sendFail)(res, 500, "server_error", "Could not load featured dishes.");
    }
}
async function handleSearchDishes(req, res) {
    const parsed = searchQuery.safeParse({ q: req.query.q ?? "" });
    if (!parsed.success) {
        return (0, http_1.sendFail)(res, 400, "invalid_query", parsed.error.issues[0].message);
    }
    const ipHash = (0, http_1.hashIp)((0, http_1.getClientIp)(req));
    if (!(0, rate_limit_1.burstLimit)(`search:${ipHash}`, 60, 60_000).allowed) {
        return (0, http_1.sendFail)(res, 429, "rate_limited", "Too many searches. Please slow down.");
    }
    try {
        const results = await (0, menu_service_1.searchDishes)(parsed.data.q);
        return (0, http_1.sendOk)(res, results, 200, { "Cache-Control": "public, s-maxage=60" });
    }
    catch (err) {
        logger_1.logger.error("api_search_failed", err);
        return (0, http_1.sendFail)(res, 500, "server_error", "Search is unavailable right now.");
    }
}
