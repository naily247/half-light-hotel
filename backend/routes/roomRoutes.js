import express from "express";

import {
  getRoomTypes,
  getAdminRoomTypes,
  getRoomTypeById,
  createRoomType,
  updateRoomType,
  deleteRoomType,
  checkRoomAvailability,
  getRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
  updateHousekeepingStatus,
  getRoomSummary,
} from "../controllers/roomController.js";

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

// ---------------------------------------------------------
// PUBLIC ROOM CATEGORIES
// ---------------------------------------------------------

router.get(
  "/types",
  getRoomTypes
);

router.get(
  "/types/admin",
  ...adminOnly,
  getAdminRoomTypes
);

router.get(
  "/types/:id",
  getRoomTypeById
);

router.post(
  "/types",
  ...adminOnly,
  createRoomType
);

router.put(
  "/types/:id",
  ...adminOnly,
  updateRoomType
);

router.delete(
  "/types/:id",
  ...adminOnly,
  deleteRoomType
);

// ---------------------------------------------------------
// PUBLIC AVAILABILITY
// ---------------------------------------------------------

router.get(
  "/availability",
  checkRoomAvailability
);

// ---------------------------------------------------------
// ADMIN PHYSICAL ROOM MANAGEMENT
// ---------------------------------------------------------

router.use(
  protect,
  requireAdmin
);

router.get(
  "/summary",
  getRoomSummary
);

router.get(
  "/",
  getRooms
);

router.post(
  "/",
  createRoom
);

router.get(
  "/:id",
  getRoomById
);

router.put(
  "/:id",
  updateRoom
);

router.delete(
  "/:id",
  deleteRoom
);

router.patch(
  "/:id/housekeeping",
  updateHousekeepingStatus
);

export default router;