
import express from "express";

import {
  getPublicMenu,
  getPublicMenuItemById,
  getAdminMenu,
  createMenuItem,
  updateMenuItem,
  deactivateMenuItem,
} from "../controllers/menuController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// ---------------------------------------------------------
// PUBLIC ROUTES
// ---------------------------------------------------------

// Browse available menu items
router.get("/", getPublicMenu);

// View a specific available menu item
router.get("/items/:id", getPublicMenuItemById);

// ---------------------------------------------------------
// ADMIN ROUTES
// ---------------------------------------------------------

// View all menu items, including unavailable dishes
router.get("/admin", protect, getAdminMenu);

// Create a new menu item
router.post("/", protect, createMenuItem);

// Update a menu item, including availability and pricing
router.put("/:id", protect, updateMenuItem);

// Deactivate a menu item without permanently deleting it
router.delete("/:id", protect, deactivateMenuItem);

export default router;
