import { Router } from "express";
import { asyncHandler } from "../lib/async-handler";
import { handleGetTestimonials } from "../controllers/testimonials.controller";

const router = Router();

router.get("/", asyncHandler(handleGetTestimonials));

export default router;

