"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const async_handler_1 = require("../lib/async-handler");
const reservations_controller_1 = require("../controllers/reservations.controller");
const http_1 = require("../lib/http");
const router = (0, express_1.Router)();
router.post("/", (0, async_handler_1.asyncHandler)(reservations_controller_1.handleCreateReservation));
router.all("/", (_req, res) => {
    return (0, http_1.sendFail)(res, 405, "method_not_allowed", "Use POST to submit a reservation request.", undefined, {
        Allow: "POST",
    });
});
exports.default = router;
