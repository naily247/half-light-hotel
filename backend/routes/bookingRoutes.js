import express from "express";

import {
  createBooking,
  getBookings,
  getBookingById,
  assignRoomAndConfirmBooking,
  updateBookingStatus,
} from "../controllers/bookingController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// ---------------------------------------------------------
// PUBLIC ROUTES
// ---------------------------------------------------------

router.post("/", createBooking);

// ---------------------------------------------------------
// ADMIN ROUTES
// ---------------------------------------------------------

router.get("/", protect, getBookings);

router.put(
  "/:id/confirm",
  protect,
  assignRoomAndConfirmBooking
);

router.put(
  "/:id/status",
  protect,
  updateBookingStatus
);

router.get(
  "/:id",
  protect,
  getBookingById
);

export default router;