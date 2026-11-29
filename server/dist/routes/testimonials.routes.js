"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const async_handler_1 = require("../lib/async-handler");
const testimonials_controller_1 = require("../controllers/testimonials.controller");
const router = (0, express_1.Router)();
router.get("/", (0, async_handler_1.asyncHandler)(testimonials_controller_1.handleGetTestimonials));
exports.default = router;
