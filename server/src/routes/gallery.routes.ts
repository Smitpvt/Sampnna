import { Router } from "express";
import { asyncHandler } from "../lib/async-handler";
import { handleGetGallery } from "../controllers/gallery.controller";

const router = Router();

router.get("/", asyncHandler(handleGetGallery));

export default router;

