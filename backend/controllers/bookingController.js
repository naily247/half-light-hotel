import mongoose from "mongoose";

import Booking from "../models/Booking.js";
import RoomType from "../models/RoomType.js";
import Room from "../models/Room.js";

import { getAvailableRoomCount } from "../utils/availability.js";
import generateBookingReference from "../utils/generateBookingReference.js";
import { validateStayDates } from "../utils/validateStayDates.js";

// ---------------------------------------------------------
// HELPERS
// ---------------------------------------------------------

const populateBooking = (query) => {
  return query
    .populate(
      "roomType",
      "name slug capacity bedType roomSize pricePerNight"
    )
    .populate(
      "room",
      "roomNumber floor status"
    );
};

// ---------------------------------------------------------
// PUBLIC BOOKING CONTROLLER
// ---------------------------------------------------------

// @desc    Create a new booking
// @route   POST /api/bookings
// @access  Public
const createBooking = async (req, res) => {
  try {
    const {
      roomType,
      checkIn,
      checkOut,
      adults,
      children = 0,
      guestName,
      email,
      phone,
      specialRequests = "",
    } = req.body;

    // -----------------------------------------------------
    // REQUIRED FIELDS
    // -----------------------------------------------------

    if (
      !roomType ||
      !checkIn ||
      !checkOut ||
      adults === undefined ||
      !guestName ||
      !email ||
      !phone
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Room type, check-in, check-out, adults, guest name, email and phone are required",
      });
    }

    // -----------------------------------------------------
    // ROOM TYPE
    // -----------------------------------------------------

    if (!mongoose.Types.ObjectId.isValid(roomType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid room type ID",
      });
    }

    const selectedRoomType = await RoomType.findOne({
      _id: roomType,
      isActive: true,
    });

    if (!selectedRoomType) {
      return res.status(404).json({
        success: false,
        message: "Room type not found or unavailable",
      });
    }

    // -----------------------------------------------------
    // STAY DATE VALIDATION
    // -----------------------------------------------------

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

    // -----------------------------------------------------
    // GUEST VALIDATION
    // -----------------------------------------------------

    const adultCount = Number(adults);
    const childCount = Number(children);

    if (!Number.isInteger(adultCount) || adultCount < 1) {
      return res.status(400).json({
        success: false,
        message: "At least one adult is required",
      });
    }

    if (!Number.isInteger(childCount) || childCount < 0) {
      return res.status(400).json({
        success: false,
        message:
          "Children must be zero or a positive whole number",
      });
    }

    const totalGuests = adultCount + childCount;

    if (totalGuests > selectedRoomType.capacity) {
      return res.status(400).json({
        success: false,
        message: `${selectedRoomType.name} accommodates a maximum of ${selectedRoomType.capacity} guests`,
      });
    }

    // -----------------------------------------------------
    // GUEST DETAILS
    // -----------------------------------------------------

    const cleanGuestName = String(guestName).trim();
    const cleanEmail = String(email).trim().toLowerCase();
    const cleanPhone = String(phone).trim();

    const cleanSpecialRequests =
      String(specialRequests).trim();

    if (!cleanGuestName) {
      return res.status(400).json({
        success: false,
        message: "Guest name is required",
      });
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address",
      });
    }

    if (!cleanPhone) {
      return res.status(400).json({
        success: false,
        message: "Phone number is required",
      });
    }

    // -----------------------------------------------------
    // FINAL AVAILABILITY CHECK
    // -----------------------------------------------------

    const availableRooms = await getAvailableRoomCount(
      selectedRoomType._id,
      checkInDate,
      checkOutDate
    );

    if (availableRooms <= 0) {
      return res.status(409).json({
        success: false,
        message: `${selectedRoomType.name} is no longer available for the selected dates`,
      });
    }

    // -----------------------------------------------------
    // SERVER-SIDE PRICE CALCULATION
    // -----------------------------------------------------

    const pricePerNight = selectedRoomType.pricePerNight;
    const totalAmount = pricePerNight * totalNights;

    // -----------------------------------------------------
    // BOOKING REFERENCE
    // -----------------------------------------------------

    const bookingReference =
      await generateBookingReference();

    // -----------------------------------------------------
    // CREATE PENDING BOOKING
    // -----------------------------------------------------

    const booking = await Booking.create({
      bookingReference,

      roomType: selectedRoomType._id,
      room: null,

      checkIn: checkInDate,
      checkOut: checkOutDate,

      adults: adultCount,
      children: childCount,

      guestName: cleanGuestName,
      email: cleanEmail,
      phone: cleanPhone,
      specialRequests: cleanSpecialRequests,

      totalNights,
      pricePerNight,
      totalAmount,

      status: "Pending",
    });

    const populatedBooking = await populateBooking(
      Booking.findById(booking._id)
    );

    res.status(201).json({
      success: true,
      message: "Booking request created successfully",
      data: populatedBooking,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "A booking reference conflict occurred. Please try again.",
      });
    }

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ---------------------------------------------------------
// ADMIN BOOKING CONTROLLERS
// ---------------------------------------------------------

// @desc    Get all bookings
// @route   GET /api/bookings
// @access  Private/Admin
const getBookings = async (req, res) => {
  try {
    const bookings = await populateBooking(
      Booking.find().sort({ createdAt: -1 })
    );

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get one booking
// @route   GET /api/bookings/:id
// @access  Private/Admin
const getBookingById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const booking = await populateBooking(
      Booking.findById(req.params.id)
    );

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Assign a physical room and confirm a pending booking
// @route   PUT /api/bookings/:id/confirm
// @access  Private/Admin
const assignRoomAndConfirmBooking = async (req, res) => {
  try {
    const { room: roomId } = req.body;

    // -----------------------------------------------------
    // BOOKING ID
    // -----------------------------------------------------

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    // -----------------------------------------------------
    // ROOM ID
    // -----------------------------------------------------

    if (!roomId) {
      return res.status(400).json({
        success: false,
        message: "Room is required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(roomId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid room ID",
      });
    }

    // -----------------------------------------------------
    // FIND BOOKING
    // -----------------------------------------------------

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (booking.status !== "Pending") {
      return res.status(400).json({
        success: false,
        message:
          "Only pending bookings can be assigned a room and confirmed",
      });
    }

    // -----------------------------------------------------
    // FIND PHYSICAL ROOM
    // -----------------------------------------------------

    const room = await Room.findById(roomId);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    // -----------------------------------------------------
    // VERIFY ROOM TYPE
    // -----------------------------------------------------

    if (
      room.roomType.toString() !==
      booking.roomType.toString()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Selected room does not belong to the booked room type",
      });
    }

    // -----------------------------------------------------
    // VERIFY OPERATIONAL STATUS
    // -----------------------------------------------------

    if (room.status !== "Available") {
      return res.status(409).json({
        success: false,
        message:
          "Selected room is not operationally available",
      });
    }

    // -----------------------------------------------------
    // CHECK DATE CONFLICT FOR THIS PHYSICAL ROOM
    // -----------------------------------------------------

    const conflictingBooking = await Booking.findOne({
      _id: { $ne: booking._id },
      room: room._id,

      status: {
        $in: ["Pending", "Confirmed", "Checked In"],
      },

      checkIn: {
        $lt: booking.checkOut,
      },

      checkOut: {
        $gt: booking.checkIn,
      },
    });

    if (conflictingBooking) {
      return res.status(409).json({
        success: false,
        message:
          "Selected room is already assigned to another booking for the selected dates",
      });
    }

    // -----------------------------------------------------
    // ASSIGN ROOM + CONFIRM
    // -----------------------------------------------------

    booking.room = room._id;
    booking.status = "Confirmed";

    await booking.save();

    const populatedBooking = await populateBooking(
      Booking.findById(booking._id)
    );

    res.status(200).json({
      success: true,
      message:
        "Room assigned and booking confirmed successfully",
      data: populatedBooking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ---------------------------------------------------------
// UPDATE BOOKING STATUS
// ---------------------------------------------------------

// @desc    Update booking lifecycle status
// @route   PUT /api/bookings/:id/status
// @access  Private/Admin
const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;

    // -----------------------------------------------------
    // BOOKING ID
    // -----------------------------------------------------

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    // -----------------------------------------------------
    // STATUS REQUIRED
    // -----------------------------------------------------

    if (!status) {
      return res.status(400).json({
        success: false,
        message: "Booking status is required",
      });
    }

    const allowedStatuses = [
      "Pending",
      "Confirmed",
      "Checked In",
      "Checked Out",
      "Cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking status",
      });
    }

    // -----------------------------------------------------
    // FIND BOOKING
    // -----------------------------------------------------

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    // -----------------------------------------------------
    // CONFIRMATION MUST USE /confirm
    // -----------------------------------------------------

    if (status === "Confirmed") {
      return res.status(400).json({
        success: false,
        message:
          "Bookings must be confirmed by assigning a physical room through the confirmation endpoint",
      });
    }

    // -----------------------------------------------------
    // SAME STATUS
    // -----------------------------------------------------

    if (booking.status === status) {
      return res.status(400).json({
        success: false,
        message: `Booking is already ${status}`,
      });
    }

    // -----------------------------------------------------
    // VALID STATUS TRANSITIONS
    // -----------------------------------------------------

    const allowedTransitions = {
      Pending: ["Cancelled"],
      Confirmed: ["Checked In", "Cancelled"],
      "Checked In": ["Checked Out"],
      "Checked Out": [],
      Cancelled: [],
    };

    const possibleNextStatuses =
      allowedTransitions[booking.status] || [];

    if (!possibleNextStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot change booking status from ${booking.status} to ${status}`,
      });
    }

    // -----------------------------------------------------
    // CHECK-IN VALIDATION
    // -----------------------------------------------------

    if (status === "Checked In") {
      if (!booking.room) {
        return res.status(400).json({
          success: false,
          message:
            "A physical room must be assigned before check-in",
        });
      }

      const now = new Date();

      const todayUTC = new Date(
        Date.UTC(
          now.getFullYear(),
          now.getMonth(),
          now.getDate()
        )
      );

      const bookingCheckInUTC = new Date(
        Date.UTC(
          booking.checkIn.getUTCFullYear(),
          booking.checkIn.getUTCMonth(),
          booking.checkIn.getUTCDate()
        )
      );

      if (todayUTC < bookingCheckInUTC) {
        return res.status(400).json({
          success: false,
          message:
            "Guest cannot be checked in before the booking check-in date",
        });
      }

      if (todayUTC >= booking.checkOut) {
        return res.status(400).json({
          success: false,
          message:
            "Guest cannot be checked in on or after the booking check-out date",
        });
      }
    }

    // -----------------------------------------------------
    // UPDATE STATUS
    // -----------------------------------------------------

    booking.status = status;

    await booking.save();

    const populatedBooking = await populateBooking(
      Booking.findById(booking._id)
    );

    res.status(200).json({
      success: true,
      message: `Booking status updated to ${status}`,
      data: populatedBooking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export {
  createBooking,
  getBookings,
  getBookingById,
  assignRoomAndConfirmBooking,
  updateBookingStatus,
};