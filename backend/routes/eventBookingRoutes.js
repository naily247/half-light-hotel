import express from "express";

import {
  checkEventAvailability,
  createEventBooking,
  getEventBookings,
  getEventBookingById,
  updateEventBooking,
  getEventSummary,
} from "../controllers/eventBookingController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

import {
  requireAdmin,
} from "../middleware/authorizeMiddleware.js";

const router = express.Router();

router.get(
  "/availability",
  checkEventAvailability
);

router.use(
  protect,
  requireAdmin
);

router.get(
  "/summary",
  getEventSummary
);

router
  .route("/")
  .get(getEventBookings)
  .post(createEventBooking);

router
  .route("/:id")
  .get(getEventBookingById)
  .patch(updateEventBooking);

export default router;