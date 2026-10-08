
import express from "express";

import {
  createContactInquiry,
  getContactInquiries,
  getContactInquiryById,
  updateContactInquiry,
  deleteContactInquiry,
} from "../controllers/contactInquiryController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// ---------------------------------------------------------
// PUBLIC ROUTES
// ---------------------------------------------------------

// Submit a contact inquiry
router.post("/", createContactInquiry);

// ---------------------------------------------------------
// PROTECTED ADMIN ROUTES
// ---------------------------------------------------------

// All routes below require authenticated admin access
router.use(protect);

// Get all inquiries with filtering, search and pagination
router.get("/", getContactInquiries);

// Get a single inquiry
router.get("/:id", getContactInquiryById);

// Update inquiry status and admin notes
router.patch("/:id", updateContactInquiry);

// Permanently delete an inquiry
router.delete("/:id", deleteContactInquiry);

export default router;
