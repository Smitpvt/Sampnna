"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const async_handler_1 = require("../lib/async-handler");
const gallery_controller_1 = require("../controllers/gallery.controller");
const router = (0, express_1.Router)();
router.get("/", (0, async_handler_1.asyncHandler)(gallery_controller_1.handleGetGallery));
exports.default = router;
