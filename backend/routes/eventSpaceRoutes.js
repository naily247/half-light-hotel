
import express from "express";

import {
  getPublicEventSpaces,
  getPublicEventSpaceBySlug,
  getAdminEventSpaces,
  getAdminEventSpaceById,
  createEventSpace,
  updateEventSpace,
  deactivateEventSpace,
} from "../controllers/eventSpaceController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// ---------------------------------------------------------
// PUBLIC ROUTES
// ---------------------------------------------------------

// Browse active event spaces
router.get("/", getPublicEventSpaces);

// View an active event space using its slug
router.get("/slug/:slug", getPublicEventSpaceBySlug);

// ---------------------------------------------------------
// ADMIN ROUTES
// ---------------------------------------------------------

// View all event spaces, including inactive spaces
router.get("/admin", protect, getAdminEventSpaces);

// View a specific event space by ID
router.get("/admin/:id", protect, getAdminEventSpaceById);

// Create an event space
router.post("/", protect, createEventSpace);

// Update an event space
router.put("/:id", protect, updateEventSpace);

// Deactivate an event space without deleting its record
router.delete("/:id", protect, deactivateEventSpace);

export default router;
