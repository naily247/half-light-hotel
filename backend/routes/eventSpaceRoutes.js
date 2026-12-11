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

import {
  requireAdmin,
} from "../middleware/authorizeMiddleware.js";

const router = express.Router();

// ---------------------------------------------------------
// PUBLIC ROUTES
// ---------------------------------------------------------

// Browse active event spaces
router.get("/", getPublicEventSpaces);

// View an active event space using its slug
router.get("/slug/:slug", getPublicEventSpaceBySlug);

// ---------------------------------------------------------
// ADMIN AUTHENTICATION AND AUTHORIZATION
// ---------------------------------------------------------

router.use(protect, requireAdmin);

// ---------------------------------------------------------
// ADMIN ROUTES
// ---------------------------------------------------------

// View all event spaces, including inactive spaces
router.get("/admin", getAdminEventSpaces);

// View a specific event space by ID
router.get("/admin/:id", getAdminEventSpaceById);

// Create an event space
router.post("/", createEventSpace);

// Update an event space
router.put("/:id", updateEventSpace);

// Deactivate an event space without deleting its record
router.delete("/:id", deactivateEventSpace);

export default router;