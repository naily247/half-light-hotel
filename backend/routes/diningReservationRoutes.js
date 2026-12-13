import express from "express";

import {
  createDiningReservation,
  checkDiningAvailability,
  getDiningReservations,
  getDiningReservationById,
  updateDiningReservation,
  getDiningSummary,
} from "../controllers/diningReservationController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

import {
  requireAdmin,
} from "../middleware/authorizeMiddleware.js";

const router = express.Router();

router.post(
  "/",
  createDiningReservation
);

router.get(
  "/availability",
  checkDiningAvailability
);

router.use(
  protect,
  requireAdmin
);

router.get(
  "/",
  getDiningReservations
);

router.get(
  "/summary",
  getDiningSummary
);

router
  .route("/:id")
  .get(getDiningReservationById)
  .put(updateDiningReservation);

export default router;