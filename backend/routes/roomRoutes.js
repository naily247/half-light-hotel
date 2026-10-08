import express from "express";

import {
  getRoomTypes,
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
} from "../controllers/roomController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// ---------------------------------------------------------
// ROOM TYPE ROUTES
// ---------------------------------------------------------

// Public:
// Guests need room types for browsing the hotel.
//
// Protected:
// Only the admin can create room types.
router
  .route("/types")
  .get(getRoomTypes)
  .post(protect, createRoomType);

// Public:
// Guests can view an individual room type.
//
// Protected:
// Only the admin can update or deactivate room types.
router
  .route("/types/:id")
  .get(getRoomTypeById)
  .put(protect, updateRoomType)
  .delete(protect, deleteRoomType);

// ---------------------------------------------------------
// AVAILABILITY ROUTE
// ---------------------------------------------------------

// Public:
// Guests need this while searching for a stay.
router.get(
  "/availability",
  checkRoomAvailability
);

// ---------------------------------------------------------
// PHYSICAL ROOM ROUTES
// ---------------------------------------------------------

// Protected:
// Physical room inventory is an internal admin function.
router
  .route("/")
  .get(protect, getRooms)
  .post(protect, createRoom);

// Protected:
// Individual physical room management is admin-only.
router
  .route("/:id")
  .get(protect, getRoomById)
  .put(protect, updateRoom)
  .delete(protect, deleteRoom);

export default router;