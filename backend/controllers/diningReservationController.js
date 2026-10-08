
import mongoose from "mongoose";
import DiningReservation from "../models/DiningReservation.js";

const ALLOWED_STATUSES = [
  "Pending",
  "Confirmed",
  "Completed",
  "Cancelled",
];

const STATUS_TRANSITIONS = {
  Pending: ["Confirmed", "Cancelled"],
  Confirmed: ["Completed", "Cancelled"],
  Completed: [],
  Cancelled: [],
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const getTodayUTC = () => {
  const now = new Date();

  return new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate()
    )
  );
};

const parseReservationDate = (value) => {
  if (typeof value !== "string" || !DATE_REGEX.test(value)) {
    return null;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    return null;
  }

  return date;
};

const isValidReservationTime = (value) =>
  typeof value === "string" && TIME_REGEX.test(value);

const validateGuestDetails = ({
  guestName,
  email,
  phone,
  guests,
  specialRequests,
}) => {
  if (
    typeof guestName !== "string" ||
    !guestName.trim() ||
    guestName.trim().length > 100
  ) {
    return "Guest name must be between 1 and 100 characters";
  }

  if (
    typeof email !== "string" ||
    !EMAIL_REGEX.test(email.trim())
  ) {
    return "A valid email address is required";
  }

  if (
    typeof phone !== "string" ||
    !/^\+?[0-9\s()-]{7,20}$/.test(phone.trim())
  ) {
    return "A valid phone number is required";
  }

  if (
    !Number.isInteger(guests) ||
    guests < 1 ||
    guests > 12
  ) {
    return "Number of guests must be between 1 and 12";
  }

  if (
    specialRequests !== undefined &&
    (typeof specialRequests !== "string" ||
      specialRequests.length > 500)
  ) {
    return "Special requests must not exceed 500 characters";
  }

  return null;
};

const validateReservationSchedule = (
  reservationDate,
  reservationTime
) => {
  const parsedDate = parseReservationDate(reservationDate);

  if (!parsedDate) {
    return {
      error: "Reservation date must be a valid YYYY-MM-DD date",
    };
  }

  if (!isValidReservationTime(reservationTime)) {
    return {
      error: "Reservation time must use HH:mm format",
    };
  }

  if (parsedDate < getTodayUTC()) {
    return {
      error: "Reservation date cannot be in the past",
    };
  }

  const now = new Date();

  const maxDate = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth() + 12,
      now.getUTCDate()
    )
  );

  if (parsedDate > maxDate) {
    return {
      error: "Reservations cannot be made more than 12 months ahead",
    };
  }

  // Compare the requested local hotel time against Sri Lanka time (UTC+05:30).
  const reservationTimestamp =
    parsedDate.getTime() +
    (Number(reservationTime.slice(0, 2)) * 60 +
      Number(reservationTime.slice(3, 5)) -
      330) *
      60_000;

  if (reservationTimestamp <= Date.now()) {
    return {
      error: "Reservation date and time must be in the future",
    };
  }

  return { date: parsedDate };
};

// PUBLIC — Create a dining reservation
export const createDiningReservation = async (req, res) => {
  try {
    const {
      guestName,
      email,
      phone,
      reservationDate,
      reservationTime,
      guests,
      specialRequests = "",
    } = req.body;

    const guestError = validateGuestDetails({
      guestName,
      email,
      phone,
      guests,
      specialRequests,
    });

    if (guestError) {
      return res.status(400).json({
        success: false,
        message: guestError,
      });
    }

    const schedule = validateReservationSchedule(
      reservationDate,
      reservationTime
    );

    if (schedule.error) {
      return res.status(400).json({
        success: false,
        message: schedule.error,
      });
    }

    const reservation = await DiningReservation.create({
      guestName: guestName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      reservationDate: schedule.date,
      reservationTime,
      guests,
      specialRequests: specialRequests.trim(),
      status: "Pending",
    });

    return res.status(201).json({
      success: true,
      message: "Dining reservation request submitted successfully",
      data: reservation,
    });
  } catch (error) {
    console.error("Create dining reservation error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create dining reservation",
    });
  }
};

// ADMIN — List dining reservations with optional filters
export const getDiningReservations = async (req, res) => {
  try {
    const { status, date, search } = req.query;
    const filter = {};

    if (status) {
      if (!ALLOWED_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid reservation status",
        });
      }

      filter.status = status;
    }

    if (date) {
      const parsedDate = parseReservationDate(date);

      if (!parsedDate) {
        return res.status(400).json({
          success: false,
          message: "Invalid date filter. Use YYYY-MM-DD",
        });
      }

      filter.reservationDate = parsedDate;
    }

    if (search) {
      if (typeof search !== "string" || search.length > 100) {
        return res.status(400).json({
          success: false,
          message: "Search must be 100 characters or fewer",
        });
      }

      const escapedSearch = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        { guestName: { $regex: escapedSearch, $options: "i" } },
        { email: { $regex: escapedSearch, $options: "i" } },
        { phone: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    const reservations = await DiningReservation.find(filter).sort({
      reservationDate: 1,
      reservationTime: 1,
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: reservations.length,
      data: reservations,
    });
  } catch (error) {
    console.error("Get dining reservations error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve dining reservations",
    });
  }
};

// ADMIN — View a single dining reservation
export const getDiningReservationById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid dining reservation ID",
      });
    }

    const reservation = await DiningReservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: "Dining reservation not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: reservation,
    });
  } catch (error) {
    console.error("Get dining reservation error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve dining reservation",
    });
  }
};

// ADMIN — Update reservation status and internal notes
export const updateDiningReservation = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid dining reservation ID",
      });
    }

    const { status, adminNotes } = req.body;

    if (status === undefined && adminNotes === undefined) {
      return res.status(400).json({
        success: false,
        message: "Provide a status or admin notes to update",
      });
    }

    const reservation = await DiningReservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: "Dining reservation not found",
      });
    }

    if (status !== undefined) {
      if (!ALLOWED_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid reservation status",
        });
      }

      if (status !== reservation.status) {
        const allowedNextStatuses =
          STATUS_TRANSITIONS[reservation.status] || [];

        if (!allowedNextStatuses.includes(status)) {
          return res.status(400).json({
            success: false,
            message: `Cannot change reservation status from ${reservation.status} to ${status}`,
          });
        }

        reservation.status = status;
      }
    }

    if (adminNotes !== undefined) {
      if (
        typeof adminNotes !== "string" ||
        adminNotes.length > 500
      ) {
        return res.status(400).json({
          success: false,
          message: "Admin notes must not exceed 500 characters",
        });
      }

      reservation.adminNotes = adminNotes.trim();
    }

    await reservation.save();

    return res.status(200).json({
      success: true,
      message: "Dining reservation updated successfully",
      data: reservation,
    });
  } catch (error) {
    console.error("Update dining reservation error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update dining reservation",
    });
  }
};
