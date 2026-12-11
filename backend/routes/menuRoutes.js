import express from "express";

import {
  getPublicMenu,
  getPublicMenuItemById,
  getAdminMenu,
  createMenuItem,
  updateMenuItem,
  deactivateMenuItem,
} from "../controllers/menuController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

import {
  requireAdmin,
} from "../middleware/authorizeMiddleware.js";

const router = express.Router();

router.get(
  "/",
  getPublicMenu
);

router.get(
  "/items/:id",
  getPublicMenuItemById
);

router.use(
  protect,
  requireAdmin
);

router.get(
  "/admin",
  getAdminMenu
);

router.post(
  "/",
  createMenuItem
);

router
  .route("/:id")
  .put(updateMenuItem)
  .delete(deactivateMenuItem);

export default router;