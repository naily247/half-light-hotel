import Booking, {
  BOOKING_STATUSES,
} from "../models/Booking.js";

import Room from "../models/Room.js";
import RoomType from "../models/RoomType.js";
import Guest from "../models/Guest.js";

import HousekeepingTask from
  "../models/HousekeepingTask.js";

import ApiError from "../utils/ApiError.js";

import {
  calculateAccommodationPrice,
} from "../services/offerPricingService.js";

import {
  readSlug,
} from "../utils/serviceValidation.js";

import generateBookingReference from
  "../utils/generateBookingReference.js";

import {
  validateStayDates,
} from "../utils/validateStayDates.js";

import {
  getHotelTodayUTC,
} from "../utils/hotelDateTime.js";

import {
  isPlainObject,
  isValidObjectId,
  isValidString,
  isValidEmail,
  isValidPhone,
  normalizeEmail,
  normalizePhone,
  parseInteger,
  escapeRegex,
} from "../utils/validation.js";

import {
  getPagination,
  paginateModel,
} from "../utils/pagination.js";

import {
  withInventoryTransaction,
  lockRoomType,
  expirePendingBookings,
  getAvailableRooms,
  assertRoomAvailable,
} from "../services/inventoryService.js";

// ---------------------------------------------------------
// BOOKING CONFIGURATION
// ---------------------------------------------------------

const PENDING_HOLD_HOURS = 24;

const BOOKING_POPULATE = [
  {
    path: "roomType",
    select:
      "name slug capacity bedType roomSize pricePerNight currency",
  },

  {
    path: "room",
    select:
      "roomNumber floor status housekeepingStatus",
  },

  {
    path: "guest",
    select:
      "name email phone",
  },
];

// ---------------------------------------------------------
// HELPERS
// ---------------------------------------------------------

const populateBooking = (query) =>
  query.populate(BOOKING_POPULATE);

const assertId = (
  value,
  label = "ID"
) => {
  if (
    typeof value !== "string" ||
    !isValidObjectId(value)
  ) {
    throw ApiError.badRequest(
      `Invalid ${label}`
    );
  }
};

const requireBody = (body) => {
  if (!isPlainObject(body)) {
    throw ApiError.badRequest(
      "Request body must be a JSON object"
    );
  }
};

const getBookingForUpdate = async (
  id,
  session
) => {
  const existing =
    await Booking.findById(id)
      .session(session);

  if (!existing) {
    throw ApiError.notFound(
      "Booking not found"
    );
  }

  await lockRoomType(
    existing.roomType,
    session
  );

await expirePendingBookings(
  existing.roomType,
  session
);

const booking = await Booking.findById(id)
  .session(session);

if (!booking) {
  throw ApiError.notFound(
    "Booking not found"
  );
}

return booking;
};

// ---------------------------------------------------------
// VALIDATE PUBLIC BOOKING INPUT
// ---------------------------------------------------------

const validateBookingInput = (
  body
) => {
  requireBody(body);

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
    offerSlug,
  } = body;

  assertId(
    roomType,
    "room type ID"
  );

  const dates =
    validateStayDates(
      checkIn,
      checkOut
    );

  if (!dates.valid) {
    throw ApiError.badRequest(
      dates.message
    );
  }

  const adultCount =
    parseInteger(adults, {
      min: 1,
      max: 20,
    });

  const childCount =
    parseInteger(children, {
      min: 0,
      max: 20,
    });

  if (adultCount === null) {
    throw ApiError.badRequest(
      "At least one adult is required"
    );
  }

  if (childCount === null) {
    throw ApiError.badRequest(
      "Invalid number of children"
    );
  }

  if (
    !isValidString(guestName, {
      min: 1,
      max: 100,
    })
  ) {
    throw ApiError.badRequest(
      "Valid guest name is required"
    );
  }

  if (!isValidEmail(email)) {
    throw ApiError.badRequest(
      "Please enter a valid email address"
    );
  }

  if (!isValidPhone(phone)) {
    throw ApiError.badRequest(
      "Please enter a valid phone number"
    );
  }

  if (
    !isValidString(
      specialRequests,
      {
        max: 1000,
      }
    )
  ) {
    throw ApiError.badRequest(
      "Special requests must not exceed 1000 characters"
    );
  }

  return {
    roomType,

    checkIn: dates.checkInDate,
    checkOut: dates.checkOutDate,
    totalNights: dates.totalNights,

    adults: adultCount,
    children: childCount,

    guestName: guestName.trim(),
    email: normalizeEmail(email),
    phone: normalizePhone(phone),

    specialRequests:
  specialRequests.trim(),

offerSlug:
  offerSlug === undefined ||
  offerSlug === null ||
  offerSlug === ""
    ? null
    : readSlug(offerSlug),
  };
};

// ---------------------------------------------------------
// INTERNAL GUEST RECORD
// ---------------------------------------------------------

const findOrCreateGuest = async (
  input,
  session
) => {
  return Guest.findOneAndUpdate(
    {
      email: input.email,
    },
    {
      $setOnInsert: {
        name: input.guestName,
        email: input.email,
        phone: input.phone,
        isActive: true,
      },
    },
    {
      returnDocument: "after",
      upsert: true,
      session,
      runValidators: true,
    }
  );
};

// ---------------------------------------------------------
// PUBLIC BOOKING CREATION
// ---------------------------------------------------------

export const createBooking = async (
  req,
  res
) => {
  const input =
    validateBookingInput(req.body);

  const booking =
    await withInventoryTransaction(
      async (session) => {
        const roomType =
          await lockRoomType(
            input.roomType,
            session
          );

        if (!roomType.isActive) {
          throw ApiError.notFound(
            "Room type not found or unavailable"
          );
        }

        if (
          input.adults +
            input.children >
          roomType.capacity
        ) {
          throw ApiError.badRequest(
            `${roomType.name} accommodates a maximum of ${roomType.capacity} guests`
          );
        }

        await expirePendingBookings(
          roomType._id,
          session
        );

        const availableRooms =
          await getAvailableRooms(
            roomType._id,
            input.checkIn,
            input.checkOut,
            { session }
          );

        if (
          availableRooms.length === 0
        ) {
          throw ApiError.conflict(
            `${roomType.name} is no longer available for the selected dates`
          );
        }

        // Reserve a physical room internally.
        // Guest confirmation still requires admin action.
        const selectedRoom =
          availableRooms[0];

        const guest =
          await findOrCreateGuest(
            input,
            session
          );

        const bookingReference =
          await generateBookingReference(
            session
          );

       const {
  pricePerNight,
  totalAmount,
  offerSnapshot,
} = await calculateAccommodationPrice({
  roomType,
  input,
  session,
});

        const expiresAt = new Date(
          Date.now() +
            PENDING_HOLD_HOURS *
              60 *
              60 *
              1000
        );

        const [created] =
          await Booking.create(
            [
              {
                ...input,

                guest: guest._id,

                room: selectedRoom._id,

                roomTypeName:
                  roomType.name,

                bookingReference,
                pricePerNight,
                totalAmount,
                offerSnapshot,

                currency: "LKR",

                source: req.admin ? "Front Desk" : "Website",
                status: "Pending",

                expiresAt,
              },
            ],
            { session }
          );

        return created;
      }
    );

  // Do not expose internal room numbers or guest
  // profile identifiers in public booking responses.
  return res.status(201).json({
    success: true,

    message:
      "Booking request created successfully",

    data: {
      _id: booking._id,

      bookingReference:
        booking.bookingReference,

      roomType: booking.roomType,

      roomTypeName:
        booking.roomTypeName,

      checkIn: booking.checkIn,
      checkOut: booking.checkOut,

      adults: booking.adults,
      children: booking.children,

      totalNights:
        booking.totalNights,

      pricePerNight:
        booking.pricePerNight,

totalAmount:
  booking.totalAmount,

offer: booking.offerSnapshot
  ? {
      name: booking.offerSnapshot.name,
      slug: booking.offerSnapshot.slug,

      pricingType:
        booking.offerSnapshot.pricingType,

      discountValue:
        booking.offerSnapshot.discountValue,

      originalSubtotal:
        booking.offerSnapshot.originalSubtotalMinor / 100,

      discount:
        booking.offerSnapshot.discountMinor / 100,
    }
  : null,

currency:
  booking.currency,

      status:
        booking.status,

      expiresAt:
        booking.expiresAt,
    },
  });
};

// ---------------------------------------------------------
// ADMIN BOOKING LIST
// ---------------------------------------------------------

export const getBookings = async (
  req,
  res
) => {
  res.set("Cache-Control", "no-store");

  const filter = {};

const {
  status,
  roomType,
  search,
  arrivalFrom,
  arrivalTo,
} = req.query;

if (
  arrivalFrom !== undefined ||
  arrivalTo !== undefined
) {
  function parseArrivalDate(value) {
    if (
      typeof value !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
      throw ApiError.badRequest(
        "Arrival dates must use YYYY-MM-DD"
      );
    }

    const date = new Date(
      `${value}T00:00:00.000Z`
    );

    if (
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== value
    ) {
      throw ApiError.badRequest(
        "Invalid arrival date"
      );
    }

    return date;
  }

  const from =
    arrivalFrom !== undefined
      ? parseArrivalDate(arrivalFrom)
      : null;

  const to =
    arrivalTo !== undefined
      ? parseArrivalDate(arrivalTo)
      : null;

  if (from && to && from > to) {
    throw ApiError.badRequest(
      "Arrival end date cannot precede its start date"
    );
  }

  filter.checkIn = {};

  if (from) {
    filter.checkIn.$gte = from;
  }

  if (to) {
    filter.checkIn.$lte = to;
  }
}

  if (status !== undefined) {
    if (
      !BOOKING_STATUSES.includes(
        status
      )
    ) {
      throw ApiError.badRequest(
        "Invalid booking status"
      );
    }

    if (status === "Pending") {
  filter.status = "Pending";

  filter.$and = [
    {
      $or: [
        { expiresAt: null },
        {
          expiresAt: {
            $gt: new Date(),
          },
        },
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
            $lte: new Date(),
          },
        },
      ],
    },
  ];
} else {
  filter.status = status;
}
  }

  if (roomType !== undefined) {
    assertId(
      roomType,
      "room type ID"
    );

    filter.roomType = roomType;
  }

  if (search !== undefined) {
    if (
      !isValidString(search, {
        min: 1,
        max: 100,
      })
    ) {
      throw ApiError.badRequest(
        "Invalid search query"
      );
    }

    const regex =
      new RegExp(
        escapeRegex(search),
        "i"
      );

    filter.$or = [
      {
        bookingReference: regex,
      },
      {
        guestName: regex,
      },
      {
        email: regex,
      },
      {
        phone: regex,
      },
    ];
  }

  const result =
    await paginateModel({
      model: Booking,
      filter,

      populate:
        BOOKING_POPULATE,

      pagination:
        getPagination(req.query),
    });

const now = Date.now();

const data = result.data.map(
  (booking) => {
    if (
      booking.status === "Pending" &&
      booking.expiresAt &&
      new Date(
        booking.expiresAt
      ).getTime() <= now
    ) {
      return {
        ...booking,
        status: "Expired",
      };
    }

    return booking;
  }
);

return res.status(200).json({
  success: true,
  count: data.length,
  data,
  pagination: result.pagination,
});
};

// ---------------------------------------------------------
// GET BOOKING
// ---------------------------------------------------------

export const getBookingById = async (
  req,
  res
) => {
  assertId(
    req.params.id,
    "booking ID"
  );

  const booking =
    await populateBooking(
      Booking.findById(
        req.params.id
      )
    );

  if (!booking) {
    throw ApiError.notFound(
      "Booking not found"
    );
  }

const data = booking.toObject();

if (
  data.status === "Pending" &&
  data.expiresAt &&
  new Date(data.expiresAt).getTime() <= Date.now()
) {
  data.status = "Expired";
}

res.set("Cache-Control", "no-store");

return res.status(200).json({
  success: true,
  data,
});
};

// ---------------------------------------------------------
// CONFIRM BOOKING / ASSIGN ROOM
// ---------------------------------------------------------

export const assignRoomAndConfirmBooking =
  async (req, res) => {
    requireBody(req.body);

    assertId(
      req.params.id,
      "booking ID"
    );

    const requestedRoom =
      req.body.room;

    if (
      requestedRoom !== undefined
    ) {
      assertId(
        requestedRoom,
        "room ID"
      );
    }

    const updated =
      await withInventoryTransaction(
        async (session) => {
          const booking =
            await getBookingForUpdate(
              req.params.id,
              session
            );

          if (
            booking.status !== "Pending"
          ) {
            throw ApiError.conflict(
              "Only active pending bookings can be confirmed"
            );
          }

          if (
            booking.checkIn <
            getHotelTodayUTC()
          ) {
            throw ApiError.conflict(
              "Booking check-in date has passed"
            );
          }

          let roomId =
            requestedRoom ||
            booking.room;

          if (!roomId) {
            const available =
              await getAvailableRooms(
                booking.roomType,
                booking.checkIn,
                booking.checkOut,
                {
                  session,
                  excludeBookingId:
                    booking._id,
                }
              );

            roomId =
              available[0]?._id;
          }

          if (!roomId) {
            throw ApiError.conflict(
              "No physical room is available"
            );
          }

          await assertRoomAvailable({
            roomTypeId:
              booking.roomType,

            roomId,

            checkIn:
              booking.checkIn,

            checkOut:
              booking.checkOut,

            excludeBookingId:
              booking._id,

            session,
          });

          booking.room = roomId;
          booking.status = "Confirmed";
          booking.confirmedAt = new Date();
          booking.expiresAt = null;

          await booking.save({
            session,
          });

          return booking._id;
        }
      );

    const booking =
      await populateBooking(
        Booking.findById(updated)
      );

    return res.status(200).json({
      success: true,

      message:
        "Room assigned and booking confirmed successfully",

      data: booking,
    });
  };

// ---------------------------------------------------------
// BOOKING LIFECYCLE
// ---------------------------------------------------------

const transitions = {
  Pending: ["Cancelled"],

  Confirmed: [
    "Checked In",
    "Cancelled",
    "No Show",
  ],

  "Checked In": [
    "Checked Out",
  ],

  "Checked Out": [],
  Cancelled: [],
  Expired: [],
  "No Show": [],
};

export const updateBookingStatus = async (
  req,
  res
) => {
  requireBody(req.body);

  assertId(
    req.params.id,
    "booking ID"
  );

  const {
    status,
    cancellationReason = "",
  } = req.body;

  if (
    !BOOKING_STATUSES.includes(status)
  ) {
    throw ApiError.badRequest(
      "Invalid booking status"
    );
  }

  if (
    !isValidString(
      cancellationReason,
      { max: 500 }
    )
  ) {
    throw ApiError.badRequest(
      "Invalid cancellation reason"
    );
  }

  const updatedId =
    await withInventoryTransaction(
      async (session) => {
        const booking =
          await getBookingForUpdate(
            req.params.id,
            session
          );

        const allowed =
          transitions[
            booking.status
          ] || [];

        if (
          !allowed.includes(status)
        ) {
          throw ApiError.conflict(
            `Cannot change booking status from ${booking.status} to ${status}`
          );
        }

        const today =
          getHotelTodayUTC();

        if (
          status === "Checked In"
        ) {
          if (
            today <
              booking.checkIn ||
            today >=
              booking.checkOut
          ) {
            throw ApiError.conflict(
              "Check-in is outside the booked stay period"
            );
          }

          const room =
            await Room.findById(
              booking.room
            ).session(session);

          if (
            !room ||
            room.status !== "Available"
          ) {
            throw ApiError.conflict(
              "Assigned room is unavailable"
            );
          }

          if (
            room.housekeepingStatus !==
            "Clean"
          ) {
            throw ApiError.conflict(
              "Room must be cleaned before check-in"
            );
          }

          const occupied =
            await Booking.exists({
              _id: {
                $ne: booking._id,
              },

              room: room._id,

              status: "Checked In",
            }).session(session);

          if (occupied) {
            throw ApiError.conflict(
              "Another guest currently occupies this room"
            );
          }

          booking.actualCheckIn =
            new Date();
        }

        if (
          status === "Checked Out"
        ) {
          const room =
            await Room.findById(
              booking.room
            ).session(session);

          if (!room) {
            throw ApiError.conflict(
              "Assigned room no longer exists"
            );
          }

          booking.actualCheckOut =
            new Date();

          room.housekeepingStatus =
            "Dirty";

          await room.save({
            session,
          });

          await HousekeepingTask.create(
            [
              {
                room: room._id,
                booking: booking._id,

                type:
                  "Checkout Cleaning",

                priority: "High",
                status: "Pending",
              },
            ],
            { session }
          );
        }

        if (
          status === "Cancelled"
        ) {
          booking.cancelledAt =
            new Date();

          booking.cancellationReason =
            cancellationReason.trim();

          booking.expiresAt = null;
        }

        if (status === "No Show") {
          if (
            today <
            booking.checkOut
          ) {
            throw ApiError.conflict(
              "No-show status is available after the booked stay period"
            );
          }
        }

        booking.status = status;

        await booking.save({
          session,
        });

        return booking._id;
      }
    );

  const booking =
    await populateBooking(
      Booking.findById(updatedId)
    );

  return res.status(200).json({
    success: true,

    message:
      `Booking status updated to ${status}`,

    data: booking,
  });
};

// ---------------------------------------------------------
// ADMIN BOOKING NOTES
// ---------------------------------------------------------

export const updateBookingNotes = async (
  req,
  res
) => {
  assertId(
    req.params.id,
    "booking ID"
  );

  requireBody(req.body);

  if (
    !isValidString(
      req.body.adminNotes,
      {
        max: 1000,
      }
    )
  ) {
    throw ApiError.badRequest(
      "Invalid administrator notes"
    );
  }

  const booking =
    await Booking.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          adminNotes:
            req.body.adminNotes.trim(),
        },

        $inc: {
          __v: 1,
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

  if (!booking) {
    throw ApiError.notFound(
      "Booking not found"
    );
  }

  return res.status(200).json({
    success: true,
    message: "Booking notes updated",
    data: booking,
  });
};

// ---------------------------------------------------------
// BOOKING SUMMARY
// ---------------------------------------------------------

export const getBookingSummary = async (
  req,
  res
) => {
  const today =
    getHotelTodayUTC();

  const tomorrow = new Date(
    today.getTime() +
      86400000
  );

  const [
    byStatus,
    arrivals,
    departures,
    occupied,
  ] = await Promise.all([
Booking.aggregate([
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
                  new Date(),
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
      count: {
        $sum: 1,
      },
    },
  },
]),

    Booking.countDocuments({
      status: "Confirmed",

      checkIn: {
        $gte: today,
        $lt: tomorrow,
      },
    }),

    Booking.countDocuments({
      status: "Checked In",

      checkOut: {
        $gte: today,
        $lt: tomorrow,
      },
    }),

    Booking.countDocuments({
      status: "Checked In",
    }),
  ]);

  const statusCounts =
    Object.fromEntries(
      BOOKING_STATUSES.map(
        (status) => [
          status,
          0,
        ]
      )
    );

  for (const item of byStatus) {
    statusCounts[item._id] =
      item.count;
  }

  return res.status(200).json({
    success: true,

    data: {
      statusCounts,
      arrivalsToday: arrivals,
      departuresToday: departures,
      occupiedRooms: occupied,
    },
  });
};