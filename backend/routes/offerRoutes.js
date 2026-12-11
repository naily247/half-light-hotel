import express from "express";

import {
  getPublicOffers,
  getPublicOfferBySlug,
  getAdminOffers,
  createOffer,
  updateOffer,
  deactivateOffer,
} from "../controllers/offerController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

import {
  requireAdmin,
} from "../middleware/authorizeMiddleware.js";

const router = express.Router();

router.get(
  "/",
  getPublicOffers
);

router.get(
  "/slug/:slug",
  getPublicOfferBySlug
);

router.use(
  protect,
  requireAdmin
);

router.get(
  "/admin",
  getAdminOffers
);

router.post(
  "/",
  createOffer
);

router
  .route("/:id")
  .put(updateOffer)
  .delete(deactivateOffer);

export default router;