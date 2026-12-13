
import mongoose from "mongoose";

import EventInquiry from "../models/EventInquiry.js";
import EventSpace from "../models/EventSpace.js";

import {
  getHotelTodayUTC,
} from "../utils/hotelDateTime.js";

import {
  getPagination,
  paginateModel,
} from "../utils/pagination.js";

import {
  readString,
} from "../utils/serviceValidation.js";

// ---------------------------------------------------------
// CONSTANTS
// ---------------------------------------------------------

const STATUSES = [
  "New",
  "Contacted",
  "In Discussion",
  "Closed",
  "Cancelled",
];

const STATUS_TRANSITIONS = {
  New: ["Contacted", "Cancelled", "Closed"],
  Contacted: ["In Discussion", "Closed", "Cancelled"],
  "In Discussion": ["Contacted", "Closed", "Cancelled"],
  Closed: [],
  Cancelled: [],
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[0-9\s()-]{7,25}$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

// ---------------------------------------------------------
// HELPERS
// ---------------------------------------------------------

const parseDate = (value) => {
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

const todayUTC = () =>
  getHotelTodayUTC();

const validateFutureDate = (value, label) => {
  const date = parseDate(value);

  if (!date) {
    return {
      error: `${label} must be a valid YYYY-MM-DD date`,
    };
  }

  if (date < todayUTC()) {
    return {
      error: `${label} cannot be in the past`,
    };
  }

  const today = todayUTC();

  const maxDate = new Date(today);
  maxDate.setUTCFullYear(maxDate.getUTCFullYear() + 2);

  if (date > maxDate) {
    return {
      error: `${label} cannot be more than 2 years ahead`,
    };
  }

  return { date };
};

const validateInquiryData = (body) => {
  const {
    eventSpace,
    contactName,
    email,
    phone,
    eventType,
    preferredDate,
    alternateDate,
    expectedGuests,
    message = "",
  } = body;

  if (!mongoose.isValidObjectId(eventSpace)) {
    return "A valid event space is required";
  }

  if (
    typeof contactName !== "string" ||
    !contactName.trim() ||
    contactName.trim().length > 100
  ) {
    return "Contact name must be between 1 and 100 characters";
  }

  if (
    typeof email !== "string" ||
    !EMAIL_REGEX.test(email.trim()) ||
    email.trim().length > 150
  ) {
    return "A valid email address is required";
  }

  if (
    typeof phone !== "string" ||
    !PHONE_REGEX.test(phone.trim())
  ) {
    return "A valid phone number is required";
  }

  if (
    typeof eventType !== "string" ||
    !eventType.trim() ||
    eventType.trim().length > 100
  ) {
    return "Event type must be between 1 and 100 characters";
  }

  const preferred = validateFutureDate(
    preferredDate,
    "Preferred date"
  );

  if (preferred.error) {
    return preferred.error;
  }

  if (
    alternateDate !== undefined &&
    alternateDate !== null &&
    alternateDate !== ""
  ) {
    const alternate = validateFutureDate(
      alternateDate,
      "Alternate date"
    );

    if (alternate.error) {
      return alternate.error;
    }

    if (alternate.date.getTime() === preferred.date.getTime()) {
      return "Alternate date must differ from the preferred date";
    }
  }

  if (
    !Number.isInteger(expectedGuests) ||
    expectedGuests < 1
  ) {
    return "Expected guest count must be a positive integer";
  }

  if (
    typeof message !== "string" ||
    message.length > 2000
  ) {
    return "Message must not exceed 2000 characters";
  }

  return null;
};

const populateSpace = (query) =>
  query.populate(
    "eventSpace",
    "name slug capacity location startingPrice isActive"
  );

const handleError = (res, error, message) => {
  if (error.isOperational) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
      code: error.code,
    });
  }

  if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  if (error.name === "VersionError") {
    return res.status(409).json({
      success: false,
      message:
        "This inquiry has been modified. Refresh and try again.",
      code: "CONFLICT",
    });
  }

  console.error(message, error);

  return res.status(500).json({
    success: false,
    message,
  });
};

// ---------------------------------------------------------
// PUBLIC — CREATE EVENT INQUIRY
// ---------------------------------------------------------

export const createEventInquiry = async (req, res) => {
  try {
    const validationError = validateInquiryData(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const space = await EventSpace.findOne({
      _id: req.body.eventSpace,
      isActive: true,
    });

    if (!space) {
      return res.status(404).json({
        success: false,
        message: "Selected event space is unavailable",
      });
    }

    if (req.body.expectedGuests > space.capacity) {
      return res.status(400).json({
        success: false,
        message: `This event space accommodates a maximum of ${space.capacity} guests`,
      });
    }

    const preferred = validateFutureDate(
      req.body.preferredDate,
      "Preferred date"
    );

    let alternateDate = null;

    if (
      req.body.alternateDate !== undefined &&
      req.body.alternateDate !== null &&
      req.body.alternateDate !== ""
    ) {
      alternateDate = validateFutureDate(
        req.body.alternateDate,
        "Alternate date"
      ).date;
    }

    const inquiry = await EventInquiry.create({
      eventSpace: space._id,
      contactName: req.body.contactName.trim(),
      email: req.body.email.trim().toLowerCase(),
      phone: req.body.phone.trim(),
      eventType: req.body.eventType.trim(),
      preferredDate: preferred.date,
      alternateDate,
      expectedGuests: req.body.expectedGuests,
      message:
        typeof req.body.message === "string"
          ? req.body.message.trim()
          : "",
      status: "New",
    });

    await inquiry.populate(
      "eventSpace",
      "name slug capacity location"
    );

    return res.status(201).json({
      success: true,
      message: "Event inquiry submitted successfully",
      data: inquiry,
    });
  } catch (error) {
    return handleError(res, error, "Unable to submit event inquiry");
  }
};

// ---------------------------------------------------------
// ADMIN — LIST EVENT INQUIRIES
// ---------------------------------------------------------

export const getEventInquiries = async (req, res) => {
  try {
    const { status, eventSpace, search } = req.query;
    const filter = {};

    if (status !== undefined) {
      if (!STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid inquiry status",
        });
      }

      filter.status = status;
    }

    if (eventSpace !== undefined) {
      if (!mongoose.isValidObjectId(eventSpace)) {
        return res.status(400).json({
          success: false,
          message: "Invalid event space ID",
        });
      }

      filter.eventSpace = eventSpace;
    }

    if (search !== undefined) {
      if (
        typeof search !== "string" ||
        search.length > 100
      ) {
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
        {
          contactName: {
            $regex: escapedSearch,
            $options: "i",
          },
        },
        {
          email: {
            $regex: escapedSearch,
            $options: "i",
          },
        },
        {
          phone: {
            $regex: escapedSearch,
            $options: "i",
          },
        },
        {
          eventType: {
            $regex: escapedSearch,
            $options: "i",
          },
        },
      ];
    }

    const result = await paginateModel({
      model: EventInquiry,

      filter,

      populate: {
        path: "eventSpace",
        select:
          "name slug capacity location startingPrice isActive",
      },

      pagination:
        getPagination(req.query),
    });

    return res.status(200).json({
      success: true,
      count: result.data.length,
      ...result,
    });

  } catch (error) {
    return handleError(res, error, "Unable to retrieve event inquiries");
  }
};

// ---------------------------------------------------------
// ADMIN — VIEW EVENT INQUIRY
// ---------------------------------------------------------

export const getEventInquiryById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event inquiry ID",
      });
    }

    const inquiry = await populateSpace(
      EventInquiry.findById(req.params.id)
    );

    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: "Event inquiry not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: inquiry,
    });
  } catch (error) {
    return handleError(res, error, "Unable to retrieve event inquiry");
  }
};

// ---------------------------------------------------------
// ADMIN — UPDATE STATUS AND NOTES
// ---------------------------------------------------------

export const updateEventInquiry = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event inquiry ID",
      });
    }

    const {
      status,
      adminNotes,
      assignedTo,
    } = req.body;

    if (
      status === undefined &&
      adminNotes === undefined &&
      assignedTo === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide a status, admin notes or staff assignment to update",
      });
    }

    const inquiry = await EventInquiry.findById(req.params.id);

    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: "Event inquiry not found",
      });
    }

    if (status !== undefined) {
      if (!STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid inquiry status",
        });
      }

      if (status !== inquiry.status) {
        const allowed = STATUS_TRANSITIONS[inquiry.status] || [];

        if (!allowed.includes(status)) {
          return res.status(400).json({
            success: false,
            message: `Cannot change inquiry status from ${inquiry.status} to ${status}`,
          });
        }

        inquiry.status = status;

        if (
          status === "Contacted" &&
          inquiry.contactedAt === null
        ) {
          inquiry.contactedAt = new Date();
        }

        if (
          status === "Closed" ||
          status === "Cancelled"
        ) {
          inquiry.closedAt = new Date();
        }
      }
    }

    if (adminNotes !== undefined) {
      if (
        typeof adminNotes !== "string" ||
        adminNotes.length > 2000
      ) {
        return res.status(400).json({
          success: false,
          message: "Admin notes must not exceed 2000 characters",
        });
      }

      inquiry.adminNotes = adminNotes.trim();
    }

    if (assignedTo !== undefined) {
      inquiry.assignedTo = readString(
        assignedTo,
        "staff assignment",
        0,
        100
      );
    }
    await inquiry.save();

    await inquiry.populate(
      "eventSpace",
      "name slug capacity location"
    );

    return res.status(200).json({
      success: true,
      message: "Event inquiry updated successfully",
      data: inquiry,
    });
  } catch (error) {
    return handleError(res, error, "Unable to update event inquiry");
  }
};
