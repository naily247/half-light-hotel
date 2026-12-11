import { randomUUID } from "node:crypto";

import Facility from "../models/Facility.js";
import Booking from "../models/Booking.js";

import ServiceRequest, {
  SERVICE_TYPES,
  SERVICE_STATUSES,
} from "../models/ServiceRequest.js";

import ApiError from "../utils/ApiError.js";

import {
  normalizeEmail,
  escapeRegex,
} from "../utils/validation.js";

import {
  parseCalendarDate,
  getHotelTodayUTC,
  addCalendarMonths,
  isValidTime,
} from "../utils/hotelDateTime.js";

import {
  getPagination,
  paginateModel,
} from "../utils/pagination.js";

import {
  readBody,
  requireId,
  readContact,
  readEnum,
  readString,
} from "../utils/serviceValidation.js";

const PRIORITIES = [
  "Low",
  "Normal",
  "High",
  "Urgent",
];

const TRANSITIONS = {
  Pending: [
    "Accepted",
    "Cancelled",
    "Rejected",
  ],

  Accepted: [
    "In Progress",
    "Completed",
    "Cancelled",
  ],

  "In Progress": [
    "Completed",
    "Cancelled",
  ],

  Completed: [],
  Cancelled: [],
  Rejected: [],
};

const POPULATE = [
  {
    path: "facility",
    select: "name slug category",
  },

  {
    path: "booking",
    select:
      "bookingReference guestName status checkIn checkOut",
  },
];

function validatePreferredSchedule(input) {
  const {
    preferredDate,
    preferredTime,
  } = input;

  if (!preferredDate) {
    if (preferredTime) {
      throw ApiError.badRequest(
        "A preferred date is required when providing a time"
      );
    }

    return {
      preferredDate: null,
      preferredTime: "",
    };
  }

  const date = parseCalendarDate(
    preferredDate
  );

  const today = getHotelTodayUTC();

  if (
    !date ||
    date < today ||
    date > addCalendarMonths(today, 12)
  ) {
    throw ApiError.badRequest(
      "Invalid preferred service date"
    );
  }

  if (preferredTime) {
    if (!isValidTime(preferredTime)) {
      throw ApiError.badRequest(
        "Invalid preferred service time"
      );
    }

    const [hours, minutes] =
      preferredTime.split(":").map(Number);

    const timestamp =
      date.getTime() +
      (hours * 60 + minutes - 330) *
        60000;

    if (timestamp <= Date.now()) {
      throw ApiError.badRequest(
        "Preferred service time must be in the future"
      );
    }
  }

  return {
    preferredDate: date,
    preferredTime: preferredTime || "",
  };
}

// PUBLIC — submit a service request
export const createServiceRequest =
  async (req, res) => {
    const input = readBody(req.body, [
      "serviceType",
      "facility",
      "guestName",
      "email",
      "phone",
      "preferredDate",
      "preferredTime",
      "description",
    ]);

    const serviceType = readEnum(
      input.serviceType,
      SERVICE_TYPES,
      "service type"
    );

    const contact = readContact(input);

    const description = readString(
      input.description,
      "request description",
      1,
      1000
    );

    const schedule =
      validatePreferredSchedule(input);

    let facility = null;

    if (serviceType === "Facility") {
      requireId(
        input.facility,
        "facility ID"
      );

      facility = await Facility.findOne({
        _id: input.facility,
        isActive: true,
        acceptsRequests: true,
      });

      if (!facility) {
        throw ApiError.conflict(
          "This facility is not accepting requests"
        );
      }
    } else if (input.facility !== undefined) {
      throw ApiError.badRequest(
        "Facility may only be supplied for a facility request"
      );
    }

    const request = await ServiceRequest.create({
      ...contact,
      ...schedule,

      serviceType,
      description,

      facility:
        facility?._id ?? null,

      requestReference:
        `HL-S-${randomUUID().toUpperCase()}`,

      priority: "Normal",
      status: "Pending",
    });

    res.status(201).json({
      success: true,

      message:
        "Your service request has been submitted for staff review",

      data: {
        _id: request._id,

        requestReference:
          request.requestReference,

        serviceType:
          request.serviceType,

        status:
          request.status,

        preferredDate:
          request.preferredDate,

        preferredTime:
          request.preferredTime,
      },
    });
  };

// ADMIN — list requests
export const getServiceRequests =
  async (req, res) => {
    const filter = {};

    const {
      status,
      serviceType,
      priority,
      search,
    } = req.query;

    if (status !== undefined) {
      filter.status = readEnum(
        status,
        SERVICE_STATUSES,
        "request status"
      );
    }

    if (serviceType !== undefined) {
      filter.serviceType = readEnum(
        serviceType,
        SERVICE_TYPES,
        "service type"
      );
    }

    if (priority !== undefined) {
      filter.priority = readEnum(
        priority,
        PRIORITIES,
        "priority"
      );
    }

    if (search !== undefined) {
      const regex = new RegExp(
        escapeRegex(
          readString(
            search,
            "search",
            1,
            100
          )
        ),
        "i"
      );

      filter.$or = [
        { requestReference: regex },
        { guestName: regex },
        { email: regex },
        { description: regex },
      ];
    }

    const result = await paginateModel({
      model: ServiceRequest,
      filter,
      populate: POPULATE,

      pagination:
        getPagination(req.query),
    });

    res.set("Cache-Control", "no-store");

    res.json({
      success: true,
      count: result.data.length,
      ...result,
    });
  };

// ADMIN — individual request
export const getServiceRequestById =
  async (req, res) => {
    requireId(req.params.id, "request ID");

    const data =
      await ServiceRequest
        .findById(req.params.id)
        .populate(POPULATE);

    if (!data) {
      throw ApiError.notFound(
        "Service request not found"
      );
    }

    res.set("Cache-Control", "no-store");

    res.json({
      success: true,
      data,
    });
  };

// ADMIN — assign and manage service request
export const updateServiceRequest =
  async (req, res) => {
    requireId(req.params.id, "request ID");

    const input = readBody(req.body, [
      "status",
      "priority",
      "assignedTo",
      "adminNotes",
      "booking",
    ]);

    if (!Object.keys(input).length) {
      throw ApiError.badRequest(
        "No request fields supplied"
      );
    }

    const request =
      await ServiceRequest.findById(
        req.params.id
      );

    if (!request) {
      throw ApiError.notFound(
        "Service request not found"
      );
    }

    if (input.status !== undefined) {
      readEnum(
        input.status,
        SERVICE_STATUSES,
        "request status"
      );

      if (
        input.status !== request.status
      ) {
        if (
          !TRANSITIONS[request.status]
            ?.includes(input.status)
        ) {
          throw ApiError.conflict(
            `Cannot change request from ${request.status} to ${input.status}`
          );
        }

        if (input.status === "Accepted") {
          request.acceptedAt =
            new Date();
        }

        if (input.status === "Completed") {
          request.completedAt =
            new Date();
        }

        if (
          [
            "Completed",
            "Cancelled",
            "Rejected",
          ].includes(input.status)
        ) {
          request.closedAt =
            new Date();
        }

        request.status =
          input.status;
      }
    }

    if (input.priority !== undefined) {
      request.priority = readEnum(
        input.priority,
        PRIORITIES,
        "priority"
      );
    }

    if (input.assignedTo !== undefined) {
      request.assignedTo = readString(
        input.assignedTo,
        "staff assignment",
        0,
        100
      );
    }

    if (input.adminNotes !== undefined) {
      request.adminNotes = readString(
        input.adminNotes,
        "administrator notes",
        0,
        1000
      );
    }

    // Only staff can associate a request
    // with an existing accommodation booking.
    if (input.booking !== undefined) {
      if (input.booking === null) {
        request.booking = null;
      } else {
        requireId(
          input.booking,
          "booking ID"
        );

        const booking =
          await Booking.findById(
            input.booking
          );

        if (!booking) {
          throw ApiError.notFound(
            "Accommodation booking not found"
          );
        }

        if (
          normalizeEmail(booking.email) !==
          normalizeEmail(request.email)
        ) {
          throw ApiError.conflict(
            "Service request and booking contact details do not match"
          );
        }

        request.booking =
          booking._id;
      }
    }

    await request.save();

    const data =
      await ServiceRequest
        .findById(request._id)
        .populate(POPULATE);

    res.json({
      success: true,
      message: "Service request updated",
      data,
    });
  };

// ADMIN — operations summary
export const getServiceSummary =
  async (req, res) => {
    const [
      grouped,
      urgent,
    ] = await Promise.all([
      ServiceRequest.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),

      ServiceRequest.countDocuments({
        priority: "Urgent",

        status: {
          $in: [
            "Pending",
            "Accepted",
            "In Progress",
          ],
        },
      }),
    ]);

    const statusCounts =
      Object.fromEntries(
        SERVICE_STATUSES.map(
          (status) => [status, 0]
        )
      );

    for (const item of grouped) {
      statusCounts[item._id] =
        item.count;
    }

    res.json({
      success: true,

      data: {
        statusCounts,
        urgentRequests: urgent,
      },
    });
  };