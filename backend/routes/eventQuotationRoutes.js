import express from "express";

import {
  createEventQuotation,
  getEventQuotations,
  getEventQuotationById,
  updateQuotationStatus,
} from "../controllers/eventQuotationController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

import {
  requireAdmin,
} from "../middleware/authorizeMiddleware.js";

const router = express.Router();

router.use(
  protect,
  requireAdmin
);

router
  .route("/")
  .get(getEventQuotations)
  .post(createEventQuotation);

router.get(
  "/:id",
  getEventQuotationById
);

router.patch(
  "/:id/status",
  updateQuotationStatus
);

export default router;