import express from "express";

import {
  createBooking,
  getBookings,
  getBookingById,
  assignRoomAndConfirmBooking,
  updateBookingStatus,
  updateBookingNotes,
  getBookingSummary,
} from "../controllers/bookingController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

import {
  requireAdmin,
} from "../middleware/authorizeMiddleware.js";

const router = express.Router();

// Public booking submission
router.post(
  "/",
  createBooking
);

// All subsequent routes require an admin.
router.use(
  protect,
  requireAdmin
);

// Authenticated front-desk reservation creation
router.post(
  "/admin",
  createBooking
);

router.get(
  "/",
  getBookings
);

router.get(
  "/summary",
  getBookingSummary
);

router.get(
  "/:id",
  getBookingById
);

router.put(
  "/:id/confirm",
  assignRoomAndConfirmBooking
);

router.put(
  "/:id/status",
  updateBookingStatus
);

router.patch(
  "/:id/notes",
  updateBookingNotes
);

export default router;