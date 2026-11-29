"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const contact_routes_1 = __importDefault(require("./contact.routes"));
const gallery_routes_1 = __importDefault(require("./gallery.routes"));
const menu_routes_1 = __importDefault(require("./menu.routes"));
const reservations_routes_1 = __importDefault(require("./reservations.routes"));
const testimonials_routes_1 = __importDefault(require("./testimonials.routes"));
const apiRouter = (0, express_1.Router)();
apiRouter.get("/health", (_req, res) => {
    res.json({ ok: true, status: "healthy", timestamp: new Date().toISOString() });
});
apiRouter.use("/menu", menu_routes_1.default);
apiRouter.use("/gallery", gallery_routes_1.default);
apiRouter.use("/testimonials", testimonials_routes_1.default);
apiRouter.use("/reservations", reservations_routes_1.default);
apiRouter.use("/contact", contact_routes_1.default);
exports.default = apiRouter;
