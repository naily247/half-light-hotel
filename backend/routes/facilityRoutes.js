import express from "express";

import {
  getFacilities,
  getFacilityBySlug,
  getAdminFacilities,
  createFacility,
  updateFacility,
  deactivateFacility,
} from "../controllers/facilityController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

import {
  requireAdmin,
} from "../middleware/authorizeMiddleware.js";

const router = express.Router();

const adminOnly = [
  protect,
  requireAdmin,
];

router.get("/", getFacilities);

router.get(
  "/admin",
  ...adminOnly,
  getAdminFacilities
);

router.get(
  "/:slug",
  getFacilityBySlug
);

router.post(
  "/",
  ...adminOnly,
  createFacility
);

router
  .route("/:id")
  .put(...adminOnly, updateFacility)
  .delete(...adminOnly, deactivateFacility);

export default router;