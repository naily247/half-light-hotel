import express from "express";

import {
  getGuests,
  getGuestById,
  getGuestBookings,
  updateGuest,
  getGuestSummary,
} from "../controllers/guestController.js";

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

router.get(
  "/",
  getGuests
);

router.get(
  "/summary",
  getGuestSummary
);

router.get(
  "/:id/bookings",
  getGuestBookings
);

router.get(
  "/:id",
  getGuestById
);

router.patch(
  "/:id",
  updateGuest
);

export default router;