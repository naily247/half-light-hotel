import mongoose from "mongoose";

import Booking from "../models/Booking.js";
import Room from "../models/Room.js";
import RoomType from "../models/RoomType.js";
import {
  getHotelTodayUTC,
} from "../utils/hotelDateTime.js";
import ApiError from "../utils/ApiError.js";

export const BLOCKING_BOOKING_STATUSES = [
  "Pending",
  "Confirmed",
  "Checked In",
];

// ---------------------------------------------------------
// INVENTORY TRANSACTION
// ---------------------------------------------------------

export const withInventoryTransaction = async (
  operation
) => {
  const session =
    await mongoose.startSession();

  let result;

  try {
    await session.withTransaction(
      async () => {
        result = await operation(session);
      },
      {
        readConcern: {
          level: "snapshot",
        },

        writeConcern: {
          w: "majority",
        },
      }
    );

    return result;
  } finally {
    await session.endSession();
  }
};

// ---------------------------------------------------------
// ROOM TYPE INVENTORY LOCK
// ---------------------------------------------------------

export const lockRoomType = async (
  roomTypeId,
  session
) => {
  if (!session?.inTransaction()) {
    throw new Error(
      "Inventory operations require an active transaction"
    );
  }

  const roomType =
    await RoomType.findOneAndUpdate(
      {
        _id: roomTypeId,
      },
      {
        $inc: {
          inventoryVersion: 1,
        },
      },
      {
        returnDocument: "after",
        session,
      }
    );

  if (!roomType) {
    throw ApiError.notFound(
      "Room type not found"
    );
  }

  return roomType;
};

// ---------------------------------------------------------
// LOCK MULTIPLE ROOM TYPES IN CONSISTENT ORDER
// ---------------------------------------------------------

export const lockRoomTypes = async (
  roomTypeIds,
  session
) => {
  const ids = [
    ...new Set(
      roomTypeIds.map(String)
    ),
  ].sort();

  for (const id of ids) {
    await lockRoomType(id, session);
  }
};

// ---------------------------------------------------------
// ACTIVE BOOKING FILTER
// ---------------------------------------------------------

export const getActiveBookingFilter = (
  now = new Date()
) => {
  return {
    $or: [
      {
        status: {
          $in: [
            "Confirmed",
            "Checked In",
          ],
        },
      },

      {
        status: "Pending",

        $or: [
          { expiresAt: null },
          {
            expiresAt: {
              $gt: now,
            },
          },
        ],
      },
    ],
  };
};

// ---------------------------------------------------------
// EXPIRE PENDING BOOKINGS
// ---------------------------------------------------------

export const expirePendingBookings = async (
  roomTypeId,
  session
) => {
  return Booking.updateMany(
    {
      roomType: roomTypeId,
      status: "Pending",

      expiresAt: {
        $ne: null,
        $lte: new Date(),
      },
    },
    {
      $set: {
        status: "Expired",
      },
    },
    {
      session,
    }
  );
};

// ---------------------------------------------------------
// PERIOD OVERLAP
// ---------------------------------------------------------

export const periodsOverlap = (
  firstStart,
  firstEnd,
  secondStart,
  secondEnd
) => {
  return (
    new Date(firstStart).getTime() <
      new Date(secondEnd).getTime() &&

    new Date(firstEnd).getTime() >
      new Date(secondStart).getTime()
  );
};

// ---------------------------------------------------------
// OPERATIONAL ROOMS
// ---------------------------------------------------------

export const getOperationalRooms = async (
  roomTypeId,
  session = null
) => {
  return Room.find({
    roomType: roomTypeId,
    status: "Available",
  })
    .sort({
      roomNumber: 1,
    })
    .session(session)
    .lean();
};

// ---------------------------------------------------------
// ACTIVE INVENTORY RESERVATIONS
// ---------------------------------------------------------

export const getActiveReservations = async (
  roomTypeId,
  {
    session = null,
    excludeBookingId = null,
  } = {}
) => {
  const filter = {
    roomType: roomTypeId,
    ...getActiveBookingFilter(),
  };

  if (excludeBookingId) {
    filter._id = {
      $ne: excludeBookingId,
    };
  }

  return Booking.find(filter)
    .select(
      "_id room checkIn checkOut status"
    )
    .session(session)
    .lean();
};

// ---------------------------------------------------------
// INVENTORY ALLOCATION HELPERS
// ---------------------------------------------------------

const getPeriod = (booking) => {
  const start = new Date(
    booking.checkIn
  ).getTime();

  const scheduledEnd = new Date(
    booking.checkOut
  ).getTime();

  const today =
    getHotelTodayUTC().getTime();

  const overdue =
    booking.status === "Checked In" &&
    scheduledEnd <= today;

  return {
    start,

    end: overdue
      ? Number.POSITIVE_INFINITY
      : scheduledEnd,
  };
};

const overlaps = (a, b) => (
  a.start < b.end &&
  a.end > b.start
);

const comparePeriods = (a, b) => (
  a.start - b.start ||
  b.end - a.end
);

const canPlace = (
  schedule,
  period
) => {
  return !schedule.some(
    (existing) =>
      overlaps(existing, period)
  );
};

// ---------------------------------------------------------
// BUILD ROOM SCHEDULES
//
// Existing allocated bookings remain fixed.
// Unallocated legacy bookings are virtually allocated.
//
// If no safe allocation can be found, availability is
// conservatively reported as zero.
// ---------------------------------------------------------

export const buildInventoryPlan = ({
  rooms,
  reservations,
  proposedReservation = null,
}) => {
  const schedules = new Map(
    rooms.map((room) => [
      String(room._id),
      [],
    ])
  );

  const unallocated = [];

  const allReservations = [
    ...reservations,
  ];

  if (proposedReservation) {
    allReservations.push(
      proposedReservation
    );
  }

  for (const booking of allReservations) {
    const period = getPeriod(booking);

    if (
      !Number.isFinite(period.start) ||
      !(period.end > period.start)
    ) {
      return {
        feasible: false,
        schedules,
      };
    }

    if (booking.room) {
      const roomId = String(
        booking.room
      );

      const schedule =
        schedules.get(roomId);

      if (!schedule) {
        return {
          feasible: false,
          schedules,
        };
      }

      if (!canPlace(schedule, period)) {
        return {
          feasible: false,
          schedules,
        };
      }

      schedule.push(period);
    } else {
      unallocated.push(period);
    }
  }

  unallocated.sort(comparePeriods);

  // Allocate unassigned reservations against the
  // complete schedules of operational rooms.
  for (const period of unallocated) {
    const candidates = [
      ...schedules.entries(),
    ].filter(
      ([, schedule]) =>
        canPlace(schedule, period)
    );

    if (candidates.length === 0) {
      return {
        feasible: false,
        schedules,
      };
    }

    candidates.sort(
      (a, b) =>
        b[1].length - a[1].length
    );

    candidates[0][1].push(
      period
    );
  }

  return {
    feasible: true,
    schedules,
  };
};

// ---------------------------------------------------------
// RETURN FEASIBLE ROOM OPTIONS
// ---------------------------------------------------------

export const getAvailableRooms = async (
  roomTypeId,
  checkIn,
  checkOut,
  {
    session = null,
    excludeBookingId = null,
  } = {}
) => {
  const rooms =
    await getOperationalRooms(
      roomTypeId,
      session
    );

  let reservations =
    await getActiveReservations(
      roomTypeId,
      {
        session,
        excludeBookingId,
      }
    );

  // Ignore historical reservations that ended
  // before the proposed stay, unless occupied.
  const proposedStart =
    new Date(checkIn).getTime();

  reservations =
    reservations.filter(
      (booking) =>
        booking.status === "Checked In" ||
        new Date(booking.checkOut).getTime() >
          proposedStart
    );

  const available = [];

  for (const room of rooms) {
    const plan = buildInventoryPlan({
      rooms,
      reservations,

      proposedReservation: {
        room: room._id,
        checkIn,
        checkOut,
        status: "Pending",
      },
    });

    if (plan.feasible) {
      available.push(room);
    }
  }

  return available;
};

// ---------------------------------------------------------
// CHECK A PARTICULAR ROOM
// ---------------------------------------------------------

export const assertRoomAvailable = async ({
  roomTypeId,
  roomId,
  checkIn,
  checkOut,
  excludeBookingId = null,
  session,
}) => {
  const availableRooms =
    await getAvailableRooms(
      roomTypeId,
      checkIn,
      checkOut,
      {
        session,
        excludeBookingId,
      }
    );

  const room = availableRooms.find(
    (item) =>
      String(item._id) ===
      String(roomId)
  );

  if (!room) {
    throw ApiError.conflict(
      "The selected room cannot be allocated for the requested stay"
    );
  }

  return room;
};