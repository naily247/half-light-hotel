import mongoose from "mongoose";
import RoomType from "../models/RoomType.js";
import Room from "../models/Room.js";
import { getAvailableRoomCount } from "../utils/availability.js";
import { validateStayDates } from "../utils/validateStayDates.js";

// ---------------------------------------------------------
// ROOM TYPE CONTROLLERS
// ---------------------------------------------------------

// @desc    Get all active room types
// @route   GET /api/rooms/types
// @access  Public
const getRoomTypes = async (req, res) => {
  try {
    const roomTypes = await RoomType.find({ isActive: true }).sort({
      pricePerNight: 1,
    });

    res.status(200).json({
      success: true,
      count: roomTypes.length,
      data: roomTypes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get a single room type
// @route   GET /api/rooms/types/:id
// @access  Public
const getRoomTypeById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid room type ID",
      });
    }

    const roomType = await RoomType.findById(req.params.id);

    if (!roomType || !roomType.isActive) {
      return res.status(404).json({
        success: false,
        message: "Room type not found",
      });
    }

    res.status(200).json({
      success: true,
      data: roomType,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Create a room type
// @route   POST /api/rooms/types
// @access  Admin - protection will be added with authentication
const createRoomType = async (req, res) => {
  try {
    const roomType = await RoomType.create(req.body);

    res.status(201).json({
      success: true,
      message: "Room type created successfully",
      data: roomType,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update a room type
// @route   PUT /api/rooms/types/:id
// @access  Admin - protection will be added with authentication
const updateRoomType = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid room type ID",
      });
    }

    const roomType = await RoomType.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!roomType) {
      return res.status(404).json({
        success: false,
        message: "Room type not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Room type updated successfully",
      data: roomType,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Deactivate a room type
// @route   DELETE /api/rooms/types/:id
// @access  Admin - protection will be added with authentication
const deleteRoomType = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid room type ID",
      });
    }

    const roomType = await RoomType.findById(req.params.id);

    if (!roomType) {
      return res.status(404).json({
        success: false,
        message: "Room type not found",
      });
    }

    roomType.isActive = false;
    await roomType.save();

    res.status(200).json({
      success: true,
      message: "Room type deactivated successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ---------------------------------------------------------
// AVAILABILITY CONTROLLER
// ---------------------------------------------------------

// @desc    Check available room types for a requested stay
// @route   GET /api/rooms/availability
// @access  Public
const checkRoomAvailability = async (req, res) => {
  try {
    const { checkIn, checkOut, adults, children = 0 } = req.query;

    if (!checkIn || !checkOut || !adults) {
      return res.status(400).json({
        success: false,
        message: "Check-in, check-out and adults are required",
      });
    }

const dateValidation = validateStayDates(
  checkIn,
  checkOut
);

if (!dateValidation.valid) {
  return res.status(400).json({
    success: false,
    message: dateValidation.message,
  });
}

const {
  checkInDate,
  checkOutDate,
  totalNights,
} = dateValidation;

    const adultCount = Number(adults);
    const childCount = Number(children);

    if (
      !Number.isInteger(adultCount) ||
      adultCount < 1 ||
      !Number.isInteger(childCount) ||
      childCount < 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Adults must be at least 1 and children cannot be negative",
      });
    }

    const guestCount = adultCount + childCount;

    const roomTypes = await RoomType.find({
      isActive: true,
      capacity: { $gte: guestCount },
    }).sort({ pricePerNight: 1 });

    const availabilityResults = [];

    for (const roomType of roomTypes) {
      const availableRooms = await getAvailableRoomCount(
        roomType._id,
        checkInDate,
        checkOutDate
      );

      if (availableRooms > 0) {
        availabilityResults.push({
          roomType: {
            _id: roomType._id,
            name: roomType.name,
            slug: roomType.slug,
            description: roomType.description,
            capacity: roomType.capacity,
            bedType: roomType.bedType,
            roomSize: roomType.roomSize,
            amenities: roomType.amenities,
            pricePerNight: roomType.pricePerNight,
            images: roomType.images,
            featured: roomType.featured,
          },
          availableRooms,
          totalNights,
          totalAmount: roomType.pricePerNight * totalNights,
        });
      }
    }

    res.status(200).json({
      success: true,
      search: {
        checkIn,
        checkOut,
        adults: adultCount,
        children: childCount,
        guests: guestCount,
        totalNights,
      },
      count: availabilityResults.length,
      data: availabilityResults,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ---------------------------------------------------------
// PHYSICAL ROOM CONTROLLERS
// ---------------------------------------------------------

// @desc    Get all physical rooms
// @route   GET /api/rooms
// @access  Admin - protection will be added with authentication
const getRooms = async (req, res) => {
  try {
    const rooms = await Room.find()
      .populate(
        "roomType",
        "name slug capacity bedType roomSize pricePerNight isActive"
      )
      .sort({ roomNumber: 1 });

    res.status(200).json({
      success: true,
      count: rooms.length,
      data: rooms,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get one physical room
// @route   GET /api/rooms/:id
// @access  Admin - protection will be added with authentication
const getRoomById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid room ID",
      });
    }

    const room = await Room.findById(req.params.id).populate(
      "roomType",
      "name slug capacity bedType roomSize pricePerNight isActive"
    );

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    res.status(200).json({
      success: true,
      data: room,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Create a physical room
// @route   POST /api/rooms
// @access  Admin - protection will be added with authentication
const createRoom = async (req, res) => {
  try {
    const { roomNumber, roomType, floor, status, notes } = req.body;

    if (!mongoose.Types.ObjectId.isValid(roomType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid room type ID",
      });
    }

    const existingRoomType = await RoomType.findById(roomType);

    if (!existingRoomType) {
      return res.status(404).json({
        success: false,
        message: "Room type not found",
      });
    }

    const room = await Room.create({
      roomNumber,
      roomType,
      floor,
      status,
      notes,
    });

    const populatedRoom = await Room.findById(room._id).populate(
      "roomType",
      "name slug capacity bedType roomSize pricePerNight isActive"
    );

    res.status(201).json({
      success: true,
      message: "Room created successfully",
      data: populatedRoom,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update a physical room
// @route   PUT /api/rooms/:id
// @access  Admin - protection will be added with authentication
const updateRoom = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid room ID",
      });
    }

    if (
      req.body.roomType &&
      !mongoose.Types.ObjectId.isValid(req.body.roomType)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid room type ID",
      });
    }

    if (req.body.roomType) {
      const existingRoomType = await RoomType.findById(req.body.roomType);

      if (!existingRoomType) {
        return res.status(404).json({
          success: false,
          message: "Room type not found",
        });
      }
    }

    const room = await Room.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    ).populate(
      "roomType",
      "name slug capacity bedType roomSize pricePerNight isActive"
    );

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Room updated successfully",
      data: room,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Mark a physical room as inactive
// @route   DELETE /api/rooms/:id
// @access  Admin - protection will be added with authentication
const deleteRoom = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid room ID",
      });
    }

    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    room.status = "Inactive";
    await room.save();

    res.status(200).json({
      success: true,
      message: "Room deactivated successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export {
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
};