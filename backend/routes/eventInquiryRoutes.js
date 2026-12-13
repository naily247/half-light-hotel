import express from "express";

import {
  createEventInquiry,
  getEventInquiries,
  getEventInquiryById,
  updateEventInquiry,
} from "../controllers/eventInquiryController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

import {
  requireAdmin,
} from "../middleware/authorizeMiddleware.js";

const router = express.Router();

// ---------------------------------------------------------
// PUBLIC ROUTES
// ---------------------------------------------------------

// Submit an event inquiry
router.post("/", createEventInquiry);

// ---------------------------------------------------------
// ADMIN AUTHENTICATION AND AUTHORIZATION
// ---------------------------------------------------------

router.use(protect, requireAdmin);

// ---------------------------------------------------------
// ADMIN ROUTES
// ---------------------------------------------------------

// View and filter all event inquiries
router.get("/", getEventInquiries);

// View a specific event inquiry
router.get("/:id", getEventInquiryById);

// Update inquiry status, notes and staff assignment
router.put("/:id", updateEventInquiry);

export default router;