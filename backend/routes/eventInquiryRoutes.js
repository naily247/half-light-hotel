
import express from "express";

import {
  createEventInquiry,
  getEventInquiries,
  getEventInquiryById,
  updateEventInquiry,
} from "../controllers/eventInquiryController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// ---------------------------------------------------------
// PUBLIC ROUTES
// ---------------------------------------------------------

// Submit an event inquiry
router.post("/", createEventInquiry);

// ---------------------------------------------------------
// ADMIN ROUTES
// ---------------------------------------------------------

// View and filter all event inquiries
router.get("/", protect, getEventInquiries);

// View a specific event inquiry
router.get("/:id", protect, getEventInquiryById);

// Update inquiry status and internal notes
router.put("/:id", protect, updateEventInquiry);

export default router;
