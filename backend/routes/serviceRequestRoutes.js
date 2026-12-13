import express from "express";

import {
  createServiceRequest,
  getServiceRequests,
  getServiceRequestById,
  updateServiceRequest,
  getServiceSummary,
} from "../controllers/serviceRequestController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

import {
  requireAdmin,
} from "../middleware/authorizeMiddleware.js";

const router = express.Router();

router.post(
  "/",
  createServiceRequest
);

router.use(
  protect,
  requireAdmin
);

router.get(
  "/",
  getServiceRequests
);

router.get(
  "/summary",
  getServiceSummary
);

router
  .route("/:id")
  .get(getServiceRequestById)
  .patch(updateServiceRequest);

export default router;