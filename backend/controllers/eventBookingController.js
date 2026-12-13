import { randomUUID } from "node:crypto";

import EventSpace from "../models/EventSpace.js";
import EventInquiry from "../models/EventInquiry.js";
import EventQuotation from "../models/EventQuotation.js";

import EventBooking, {
  EVENT_BOOKING_STATUSES,
} from "../models/EventBooking.js";

import ApiError from "../utils/ApiError.js";

import {
  escapeRegex,
} from "../utils/validation.js";

import {
  parseCalendarDate,
} from "../utils/hotelDateTime.js";

import {
  getPagination,
  paginateModel,
} from "../utils/pagination.js";

import {
  readBody,
  requireId,
  readString,
  readEnum,
  readInteger,
} from "../utils/serviceValidation.js";

import {
  withInventoryTransaction,
  lockEventSpace,
  validateEventSchedule,
  isEventSpaceAvailable,
  assertEventSpaceAvailable,
} from "../services/eventInventoryService.js";

const TRANSITIONS = {
  Confirmed: [
    "In Progress",
    "Cancelled",
  ],

  "In Progress": [
    "Completed",
  ],

  Completed: [],
  Cancelled: [],
};

const POPULATE = [
  {
    path: "eventSpace",
    select: "name slug capacity location",
  },

  {
    path: "quotation",
    select:
      "reference revision subtotal discount totalAmount currency status",
  },

  {
    path: "inquiry",
    select: "contactName eventType status",
  },
];

export const checkEventAvailability =
  async (req, res) => {
    requireId(
      req.query.eventSpace,
      "event space ID"
    );

    const guests = readInteger(
      req.query.guests,
      "guest count",
      1,
      100000
    );

    const space = await EventSpace.findOne({
      _id: req.query.eventSpace,
      isActive: true,
    });

    if (!space) {
      throw ApiError.notFound(
        "Event space unavailable"
      );
    }

    const schedule =
      validateEventSchedule(req.query);

    const available =
      guests <= space.capacity &&
      await isEventSpaceAvailable({
        eventSpaceId: space._id,
        ...schedule,
      });

    res.set("Cache-Control", "no-store");

    res.json({
      success: true,

      data: {
        eventSpace: space._id,
        name: space.name,
        capacity: space.capacity,
        available,
        ...schedule,
      },
    });
  };

export const createEventBooking =
  async (req, res) => {
    const input = readBody(req.body, [
      "quotation",
      "eventDate",
      "startTime",
      "endTime",
      "setupMinutes",
      "teardownMinutes",
      "assignedTo",
      "notes",
    ]);

    requireId(
      input.quotation,
      "quotation ID"
    );

    const assignedTo = readString(
      input.assignedTo ?? "",
      "staff assignment",
      0,
      100
    );

    const notes = readString(
      input.notes ?? "",
      "event notes",
      0,
      2000
    );

    const data =
      await withInventoryTransaction(
        async (session) => {
          const initial =
            await EventQuotation.findById(
              input.quotation
            ).session(session);

          if (!initial) {
            throw ApiError.notFound(
              "Quotation not found"
            );
          }

          const space = await lockEventSpace(
            initial.eventSpace,
            session
          );

          const inquiry =
            await EventInquiry.findOneAndUpdate(
              {
                _id: initial.inquiry,
              },
              {
                $inc: {
                  quotationVersion: 1,
                  __v: 1,
                },
              },
              {
                returnDocument: "after",
                session,
              }
            );

          if (!inquiry) {
            throw ApiError.notFound(
              "Event inquiry not found"
            );
          }

          const quotation =
            await EventQuotation.findById(
              input.quotation
            ).session(session);

          if (
            quotation.status !== "Accepted"
          ) {
            throw ApiError.conflict(
              "An accepted quotation is required"
            );
          }

          if (
            quotation.validUntil <= new Date()
          ) {
            throw ApiError.conflict(
              "The quotation has expired"
            );
          }

          if (
            ["Closed", "Cancelled"].includes(
              inquiry.status
            )
          ) {
            throw ApiError.conflict(
              "The inquiry is no longer open"
            );
          }

          if (
            !space.isActive ||
            inquiry.expectedGuests >
              space.capacity
          ) {
            throw ApiError.conflict(
              "The selected venue cannot accommodate this event"
            );
          }

          if (
            String(inquiry.eventSpace) !==
            String(space._id)
          ) {
            throw ApiError.conflict(
              "Quotation venue and inquiry venue do not match"
            );
          }

          const existing =
            await EventBooking.exists({
              inquiry: inquiry._id,

              status: {
                $in: [
                  "Confirmed",
                  "In Progress",
                  "Completed",
                ],
              },
            }).session(session);

          if (existing) {
            throw ApiError.conflict(
              "This inquiry already has an event booking"
            );
          }

          const schedule =
            validateEventSchedule(input);

          await assertEventSpaceAvailable({
            eventSpaceId: space._id,
            ...schedule,
            session,
          });

          const [booking] =
            await EventBooking.create(
              [
                {
                  reference:
                    `HL-E-${randomUUID().toUpperCase()}`,

                  inquiry: inquiry._id,
                  quotation: quotation._id,

                  eventSpace: space._id,
                  eventSpaceName: space.name,

                  contactName:
                    inquiry.contactName,

                  email: inquiry.email,
                  phone: inquiry.phone,

                  eventType: inquiry.eventType,

                  expectedGuests:
                    inquiry.expectedGuests,

                  ...schedule,

                  agreedAmount:
                    quotation.totalAmount,

                  currency: "LKR",
                  assignedTo,
                  notes,

                  status: "Confirmed",
                },
              ],
              { session }
            );

          inquiry.status = "Closed";

          inquiry.closedAt =
            new Date();

          await inquiry.save({
            session,
          });

          return booking;
        }
      );

    res.status(201).json({
      success: true,
      message: "Event booking confirmed",
      data,
    });
  };

export const getEventBookings =
  async (req, res) => {
    const filter = {};

    if (req.query.status !== undefined) {
      filter.status = readEnum(
        req.query.status,
        EVENT_BOOKING_STATUSES,
        "event booking status"
      );
    }

    if (
      req.query.eventSpace !== undefined
    ) {
      filter.eventSpace = requireId(
        req.query.eventSpace,
        "event space ID"
      );
    }

    if (req.query.date !== undefined) {
      const date = parseCalendarDate(
        req.query.date
      );

      if (!date) {
        throw ApiError.badRequest(
          "Invalid event date"
        );
      }

      filter.eventDate = date;
    }

    if (req.query.search !== undefined) {
      const regex = new RegExp(
        escapeRegex(
          readString(
            req.query.search,
            "search",
            1,
            100
          )
        ),
        "i"
      );

      filter.$or = [
        { reference: regex },
        { contactName: regex },
        { email: regex },
        { eventType: regex },
      ];
    }

    const result = await paginateModel({
      model: EventBooking,
      filter,
      populate: POPULATE,

      sort: {
        startAt: 1,
        _id: 1,
      },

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

export const getEventBookingById =
  async (req, res) => {
    requireId(req.params.id);

    const data =
      await EventBooking.findById(
        req.params.id
      ).populate(POPULATE);

    if (!data) {
      throw ApiError.notFound(
        "Event booking not found"
      );
    }

    res.set("Cache-Control", "no-store");

    res.json({
      success: true,
      data,
    });
  };

export const updateEventBooking =
  async (req, res) => {
    requireId(req.params.id);

    const input = readBody(req.body, [
      "status",
      "assignedTo",
      "notes",
      "cancellationReason",
    ]);

    if (!Object.keys(input).length) {
      throw ApiError.badRequest(
        "No event booking changes supplied"
      );
    }

    const data =
      await withInventoryTransaction(
        async (session) => {
          const initial =
            await EventBooking.findById(
              req.params.id
            ).session(session);

          if (!initial) {
            throw ApiError.notFound(
              "Event booking not found"
            );
          }

          await lockEventSpace(
            initial.eventSpace,
            session
          );

          const booking =
            await EventBooking.findById(
              req.params.id
            ).session(session);

          if (
            input.status !== undefined
          ) {
            const nextStatus = readEnum(
              input.status,
              EVENT_BOOKING_STATUSES,
              "event booking status"
            );

            if (
              nextStatus !== booking.status
            ) {
              if (
                !TRANSITIONS[booking.status]
                  ?.includes(nextStatus)
              ) {
                throw ApiError.conflict(
                  `Cannot change event from ${booking.status} to ${nextStatus}`
                );
              }

              if (
                nextStatus === "In Progress"
              ) {
                if (
                  new Date() <
                    booking.reservedFrom ||
                  new Date() >=
                    booking.reservedUntil
                ) {
                  throw ApiError.conflict(
                    "The event is outside its reserved operating period"
                  );
                }

                booking.startedAt =
                  new Date();
              }

              if (
                nextStatus === "Completed"
              ) {
                if (
                  new Date() <
                  booking.reservedUntil
                ) {
                  throw ApiError.conflict(
                    "The reserved teardown period has not ended"
                  );
                }

                booking.completedAt =
                  new Date();
              }

              if (
                nextStatus === "Cancelled"
              ) {
                booking.cancellationReason =
                  readString(
                    input.cancellationReason,
                    "cancellation reason",
                    1,
                    500
                  );

                booking.cancelledAt =
                  new Date();
              }

              booking.status =
                nextStatus;
            }
          }

          if (
            input.assignedTo !== undefined
          ) {
            booking.assignedTo =
              readString(
                input.assignedTo,
                "staff assignment",
                0,
                100
              );
          }

          if (input.notes !== undefined) {
            booking.notes = readString(
              input.notes,
              "event notes",
              0,
              2000
            );
          }

          await booking.save({
            session,
          });

          return booking;
        }
      );

    res.json({
      success: true,
      message: "Event booking updated",
      data,
    });
  };

export const getEventSummary =
  async (req, res) => {
    const [
      venues,
      inquiries,
      quotations,
      bookings,
    ] = await Promise.all([
      EventSpace.countDocuments({
        isActive: true,
      }),

      EventInquiry.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),

      EventQuotation.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),

      EventBooking.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
            agreedAmount: {
              $sum: "$agreedAmount",
            },
          },
        },
      ]),
    ]);

    res.json({
      success: true,

      data: {
        activeVenues: venues,
        inquiries,
        quotations,
        bookings,
        currency: "LKR",
      },
    });
  };