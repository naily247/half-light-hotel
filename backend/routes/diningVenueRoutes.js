import express from "express";

import {
  getDiningVenues,
  getDiningVenue,
  getAdminDiningVenues,
  createDiningVenue,
  updateDiningVenue,
  deactivateDiningVenue,
  getDiningTables,
  createDiningTable,
  updateDiningTable,
  deactivateDiningTable,
} from "../controllers/diningVenueController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

import {
  requireAdmin,
} from "../middleware/authorizeMiddleware.js";

const router = express.Router();

const adminOnly = [
  protect,
  requireAdmin,
];

router.get("/", getDiningVenues);

router.get(
  "/admin",
  ...adminOnly,
  getAdminDiningVenues
);

router
  .route("/:venueId/tables")
  .get(...adminOnly, getDiningTables)
  .post(...adminOnly, createDiningTable);

router
  .route("/:venueId/tables/:tableId")
  .put(...adminOnly, updateDiningTable)
  .delete(...adminOnly, deactivateDiningTable);

router.get("/:slug", getDiningVenue);

router.post(
  "/",
  ...adminOnly,
  createDiningVenue
);

router
  .route("/:id")
  .put(...adminOnly, updateDiningVenue)
  .delete(...adminOnly, deactivateDiningVenue);

export default router;