import { Router } from "express";
import { asyncHandler } from "../lib/async-handler";
import {
  handleGetCategoryBySlug,
  handleGetFeaturedDishes,
  handleGetMenu,
  handleListCategories,
  handleSearchDishes,
} from "../controllers/menu.controller";

const router = Router();

router.get("/", asyncHandler(handleGetMenu));
router.get("/categories", asyncHandler(handleListCategories));
router.get("/categories/:slug", asyncHandler(handleGetCategoryBySlug));
router.get("/featured", asyncHandler(handleGetFeaturedDishes));
router.get("/search", asyncHandler(handleSearchDishes));

export default router;

