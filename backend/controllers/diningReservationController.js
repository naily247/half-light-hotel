import { randomUUID } from "node:crypto";

import DiningVenue from "../models/DiningVenue.js";
import DiningTable from "../models/DiningTable.js";
import DiningReservation, {
  DINING_STATUSES,
} from "../models/DiningReservation.js";

import ApiError from "../utils/ApiError.js";

import {
  isValidObjectId,
  escapeRegex,
} from "../utils/validation.js";

import {
  parseCalendarDate,
  formatCalendarDate,
} from "../utils/hotelDateTime.js";

import {
  getPagination,
  paginateModel,
} from "../utils/pagination.js";

import {
  readBody,
  requireId,
  readContact,
  readInteger,
  readString,
  readEnum,
  readSlug,
} from "../utils/serviceValidation.js";

import {
  withInventoryTransaction,
  lockVenue,
  validateDiningSchedule,
  getAvailableTables,
  expireDiningHolds,
  effectiveDiningStatus,
} from "../services/diningInventoryService.js";

const HOLD_MINUTES = 120;

const POPULATE = [
  {
    path: "venue",
    select: "name slug category",
  },

  {
    path: "table",
    select: "tableNumber capacity location status",
  },
];

const TRANSITIONS = {
  Pending: [
    "Confirmed",
    "Cancelled",
  ],

  Confirmed: [
    "Completed",
    "Cancelled",
    "No Show",
  ],

  Completed: [],
  Cancelled: [],
  Expired: [],
  "No Show": [],
};

function venueFilter(value = "ember-dining") {
  if (typeof value !== "string") {
    throw ApiError.badRequest(
      "Invalid dining venue"
    );
  }

  if (isValidObjectId(value)) {
    return { _id: value };
  }

  return {
    slug: readSlug(value),
  };
}

async function findVenue(
  value,
  session = null
) {
  const venue = await DiningVenue.findOne(
    venueFilter(value)
  ).session(session);

  if (!venue) {
    throw ApiError.notFound(
      "Dining venue not found"
    );
  }

  return venue;
}

const effectiveReservation = (reservation) => ({
  ...reservation,

  status:
    effectiveDiningStatus(reservation),
});

// ---------------------------------------------------------
// PUBLIC — CHECK DINING AVAILABILITY
// ---------------------------------------------------------

export const checkDiningAvailability =
  async (req, res) => {
    const venue = await findVenue(
      req.query.venue
    );

    const guests = readInteger(
      req.query.guests,
      "number of guests",
      1,
      12
    );

    const schedule =
      validateDiningSchedule({
        venue,

        reservationDate:
          req.query.reservationDate,

        reservationTime:
          req.query.reservationTime,
      });

    const tables = await getAvailableTables({
      venueId: venue._id,
      guests,
      startAt: schedule.startAt,
      endAt: schedule.endAt,
    });

    res.set("Cache-Control", "no-store");

    res.json({
      success: true,

      data: {
        venue: {
          _id: venue._id,
          name: venue.name,
          slug: venue.slug,
        },

        reservationDate:
          req.query.reservationDate,

        reservationTime:
          schedule.reservationTime,

        guests,

        durationMinutes:
          schedule.durationMinutes,

        available: tables.length > 0,
        availableTables: tables.length,
      },
    });
  };

// ---------------------------------------------------------
// PUBLIC — CREATE DINING RESERVATION
// ---------------------------------------------------------

export const createDiningReservation =
  async (req, res) => {
    const input = readBody(req.body, [
      "venue",
      "guestName",
      "email",
      "phone",
      "reservationDate",
      "reservationTime",
      "guests",
      "specialRequests",
    ]);

    const contact = readContact(input);

    const guests = readInteger(
      input.guests,
      "number of guests",
      1,
      12
    );

    const specialRequests = readString(
      input.specialRequests ?? "",
      "special requests",
      0,
      500
    );

    const initialVenue =
      await findVenue(input.venue);

    const reservation =
      await withInventoryTransaction(
        async (session) => {
          const venue = await lockVenue(
            initialVenue._id,
            session
          );

          const schedule =
            validateDiningSchedule({
              venue,

              reservationDate:
                input.reservationDate,

              reservationTime:
                input.reservationTime,
            });

          await expireDiningHolds(
            venue._id,
            session
          );

          const tables =
            await getAvailableTables({
              venueId: venue._id,
              guests,

              startAt:
                schedule.startAt,

              endAt:
                schedule.endAt,

              session,
            });

          if (!tables.length) {
            throw ApiError.conflict(
              "No suitable dining table is available for the selected time"
            );
          }

          const expiresAt = new Date(
            Math.min(
              Date.now() +
                HOLD_MINUTES * 60000,

              schedule.startAt.getTime()
            )
          );

          if (expiresAt <= new Date()) {
            throw ApiError.conflict(
              "The reservation time has passed"
            );
          }

          const [created] =
            await DiningReservation.create(
              [
                {
                  ...contact,
                  ...schedule,

                  guests,
                  specialRequests,

                  venue: venue._id,
                  table: tables[0]._id,

                  reservationReference:
                    `HL-D-${randomUUID().toUpperCase()}`,

                  status: "Pending",
                  expiresAt,
                },
              ],
              { session }
            );

          return created;
        }
      );

    // Do not expose internal table allocation
    // or administrative notes.
    res.status(201).json({
      success: true,

      message:
        "Dining reservation request submitted successfully",

      data: {
        _id: reservation._id,

        reservationReference:
          reservation.reservationReference,

        venue: reservation.venue,

        guestName:
          reservation.guestName,

        email:
          reservation.email,

        phone:
          reservation.phone,

        reservationDate:
          reservation.reservationDate,

        reservationTime:
          reservation.reservationTime,

        durationMinutes:
          reservation.durationMinutes,

        guests:
          reservation.guests,

        specialRequests:
          reservation.specialRequests,

        status:
          reservation.status,

        expiresAt:
          reservation.expiresAt,
      },
    });
  };

// ---------------------------------------------------------
// ADMIN — LIST RESERVATIONS
// ---------------------------------------------------------

export const getDiningReservations =
  async (req, res) => {
    const filter = {};
    const now = new Date();

    const {
      venue,
      status,
      date,
      search,
    } = req.query;

    if (venue !== undefined) {
      filter.venue = requireId(
        venue,
        "venue ID"
      );
    }

    if (status !== undefined) {
      readEnum(
        status,
        DINING_STATUSES,
        "reservation status"
      );

      if (status === "Pending") {
        filter.status = "Pending";

        filter.$and = [
          {
            $or: [
              { expiresAt: null },
              { expiresAt: { $gt: now } },
            ],
          },
        ];
      } else if (status === "Expired") {
        filter.$and = [
          {
            $or: [
              { status: "Expired" },

              {
                status: "Pending",

                expiresAt: {
                  $ne: null,
                  $lte: now,
                },
              },
            ],
          },
        ];
      } else {
        filter.status = status;
      }
    }

    if (date !== undefined) {
      const parsed = parseCalendarDate(
        date
      );

      if (!parsed) {
        throw ApiError.badRequest(
          "Invalid date filter"
        );
      }

      filter.reservationDate = parsed;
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
        { reservationReference: regex },
        { guestName: regex },
        { email: regex },
        { phone: regex },
      ];
    }

    const result = await paginateModel({
      model: DiningReservation,

      filter,

      populate: POPULATE,

      sort: {
        reservationDate: 1,
        reservationTime: 1,
        createdAt: -1,
        _id: 1,
      },

      pagination:
        getPagination(req.query),
    });

    const data = result.data.map(
      effectiveReservation
    );

    res.set("Cache-Control", "no-store");

    res.json({
      success: true,
      count: data.length,
      data,
      pagination: result.pagination,
    });
  };

// ---------------------------------------------------------
// ADMIN — INDIVIDUAL RESERVATION
// ---------------------------------------------------------

export const getDiningReservationById =
  async (req, res) => {
    requireId(
      req.params.id,
      "reservation ID"
    );

    const reservation =
      await DiningReservation
        .findById(req.params.id)
        .populate(POPULATE)
        .lean();

    if (!reservation) {
      throw ApiError.notFound(
        "Dining reservation not found"
      );
    }

    res.set("Cache-Control", "no-store");

    res.json({
      success: true,

      data:
        effectiveReservation(reservation),
    });
  };

// ---------------------------------------------------------
// ADMIN — CONFIRM, CANCEL OR COMPLETE
// ---------------------------------------------------------

export const updateDiningReservation =
  async (req, res) => {
    requireId(
      req.params.id,
      "reservation ID"
    );

    const input = readBody(req.body, [
      "status",
      "adminNotes",
      "venue",
      "table",
    ]);

    if (!Object.keys(input).length) {
      throw ApiError.badRequest(
        "No reservation changes supplied"
      );
    }

    if (input.status !== undefined) {
      readEnum(
        input.status,
        DINING_STATUSES,
        "reservation status"
      );
    }

    if (input.adminNotes !== undefined) {
      input.adminNotes = readString(
        input.adminNotes,
        "administrator notes",
        0,
        500
      );
    }

    if (input.table !== undefined) {
      requireId(
        input.table,
        "table ID"
      );
    }

    if (
      (
        input.table !== undefined ||
        input.venue !== undefined
      ) &&
      input.status !== "Confirmed"
    ) {
      throw ApiError.badRequest(
        "Venue and table allocation requires confirmation"
      );
    }

    const updatedId =
      await withInventoryTransaction(
        async (session) => {
          const reservation =
            await DiningReservation.findById(
              req.params.id
            ).session(session);

          if (!reservation) {
            throw ApiError.notFound(
              "Dining reservation not found"
            );
          }

          let venue = null;

          if (reservation.venue) {
            venue = await lockVenue(
              reservation.venue,
              session
            );
          }

          const currentStatus =
            effectiveDiningStatus(
              reservation
            );

          const nextStatus =
            input.status ?? currentStatus;

          const legacyAllocation =
            currentStatus === "Confirmed" &&
            nextStatus === "Confirmed" &&
            (
              !reservation.venue ||
              !reservation.table ||
              !reservation.startAt ||
              !reservation.endAt
            );

          if (
            nextStatus !== currentStatus &&
            !TRANSITIONS[currentStatus]
              ?.includes(nextStatus)
          ) {
            throw ApiError.conflict(
              `Cannot change reservation from ${currentStatus} to ${nextStatus}`
            );
          }

          const needsConfirmation =
            (
              currentStatus === "Pending" &&
              nextStatus === "Confirmed"
            ) ||
            legacyAllocation;

          if (needsConfirmation) {
            if (input.venue !== undefined) {
              const selected =
                await findVenue(
                  input.venue,
                  session
                );

              if (
                venue &&
                String(venue._id) !==
                  String(selected._id)
              ) {
                throw ApiError.badRequest(
                  "Changing an existing reservation's venue is not supported"
                );
              }

              if (!venue) {
                venue = await lockVenue(
                  selected._id,
                  session
                );
              }
            }

            if (!venue) {
              throw ApiError.badRequest(
                "Select a venue for this legacy reservation"
              );
            }

            let schedule;

            if (
              reservation.startAt &&
              reservation.endAt
            ) {
              if (
                !venue.isActive ||
                reservation.startAt <= new Date()
              ) {
                throw ApiError.conflict(
                  "The reservation can no longer be confirmed"
                );
              }

              schedule = {
                startAt:
                  reservation.startAt,

                endAt:
                  reservation.endAt,
              };
            } else {
              schedule =
                validateDiningSchedule({
                  venue,

                  reservationDate:
                    formatCalendarDate(
                      reservation.reservationDate
                    ),

                  reservationTime:
                    reservation.reservationTime,
                });
            }

            const tables =
              await getAvailableTables({
                venueId: venue._id,

                guests:
                  reservation.guests,

                startAt:
                  schedule.startAt,

                endAt:
                  schedule.endAt,

                excludeReservationId:
                  reservation._id,

                session,
              });

            const requestedId =
              input.table ??
              reservation.table;

            const selectedTable =
              requestedId
                ? tables.find(
                    (table) =>
                      String(table._id) ===
                      String(requestedId)
                  )
                : tables[0];

            if (!selectedTable) {
              throw ApiError.conflict(
                "No suitable table is available"
              );
            }

            Object.assign(
              reservation,
              schedule
            );

            reservation.venue =
              venue._id;

            reservation.table =
              selectedTable._id;

            reservation.confirmedAt =
              new Date();

            reservation.expiresAt =
              null;

            if (!reservation.reservationReference) {
              reservation.reservationReference =
                `HL-D-${randomUUID().toUpperCase()}`;
            }
          } else if (
            input.table !== undefined ||
            input.venue !== undefined
          ) {
            throw ApiError.conflict(
              "This reservation is already allocated"
            );
          }

          if (
            nextStatus === "Completed" &&
            currentStatus !== "Completed"
          ) {
            if (
              reservation.startAt &&
              reservation.startAt > new Date()
            ) {
              throw ApiError.conflict(
                "Reservation has not started yet"
              );
            }

            reservation.completedAt =
              new Date();
          }

          if (
            nextStatus === "No Show" &&
            currentStatus !== "No Show"
          ) {
            if (
              !reservation.endAt ||
              reservation.endAt > new Date()
            ) {
              throw ApiError.conflict(
                "No-show status requires an elapsed reservation period"
              );
            }
          }

          if (
            nextStatus === "Cancelled" &&
            currentStatus !== "Cancelled"
          ) {
            reservation.cancelledAt =
              new Date();

            reservation.expiresAt =
              null;
          }

          if (input.adminNotes !== undefined) {
            reservation.adminNotes =
              input.adminNotes;
          }

          reservation.status =
            nextStatus;

          await reservation.save({
            session,
          });

          return reservation._id;
        }
      );

    const data =
      await DiningReservation
        .findById(updatedId)
        .populate(POPULATE);

    res.json({
      success: true,

      message:
        "Dining reservation updated successfully",

      data,
    });
  };

// ---------------------------------------------------------
// ADMIN — DINING SUMMARY
// ---------------------------------------------------------

export const getDiningSummary =
  async (req, res) => {
    const now = new Date();

    const [
      venues,
      tables,
      reservations,
      legacyReservations,
    ] = await Promise.all([
      DiningVenue.countDocuments({
        isActive: true,
      }),

      DiningTable.countDocuments({
        status: "Available",
      }),

      DiningReservation.aggregate([
        {
          $project: {
            effectiveStatus: {
              $cond: [
                {
                  $and: [
                    {
                      $eq: [
                        "$status",
                        "Pending",
                      ],
                    },
                    {
                      $ne: [
                        {
                          $ifNull: [
                            "$expiresAt",
                            null,
                          ],
                        },
                        null,
                      ],
                    },
                    {
                      $lte: [
                        "$expiresAt",
                        now,
                      ],
                    },
                  ],
                },
                "Expired",
                "$status",
              ],
            },
          },
        },
        {
          $group: {
            _id: "$effectiveStatus",
            count: { $sum: 1 },
          },
        },
      ]),

      DiningReservation.countDocuments({
        status: {
          $in: [
            "Pending",
            "Confirmed",
          ],
        },

        $or: [
          { venue: null },
          { table: null },
          { startAt: null },
          { endAt: null },
        ],
      }),
    ]);

    const statusCounts =
      Object.fromEntries(
        DINING_STATUSES.map(
          (status) => [status, 0]
        )
      );

    for (const item of reservations) {
      statusCounts[item._id] =
        item.count;
    }

    res.json({
      success: true,

      data: {
        activeVenues: venues,
        operationalTables: tables,
        statusCounts,
        legacyReservations,
      },
    });
  };