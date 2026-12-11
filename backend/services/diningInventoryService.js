import DiningVenue from "../models/DiningVenue.js";
import DiningTable from "../models/DiningTable.js";
import DiningReservation from "../models/DiningReservation.js";

import ApiError from "../utils/ApiError.js";

import {
  parseCalendarDate,
  getHotelTodayUTC,
  addCalendarMonths,
  isValidTime,
} from "../utils/hotelDateTime.js";

import {
  withInventoryTransaction,
} from "./inventoryService.js";

export { withInventoryTransaction };

export const toMinutes = (time) => {
  const [hours, minutes] =
    time.split(":").map(Number);

  return hours * 60 + minutes;
};

export const lockVenue = async (
  venueId,
  session
) => {
  if (!session?.inTransaction()) {
    throw new Error(
      "Dining inventory requires an active transaction"
    );
  }

  const venue = await DiningVenue.findOneAndUpdate(
    { _id: venueId },
    {
      $inc: { inventoryVersion: 1 },
    },
    {
      returnDocument: "after",
      session,
    }
  );

  if (!venue) {
    throw ApiError.notFound(
      "Dining venue not found"
    );
  }

  return venue;
};

export const activeDiningFilter = (
  now = new Date()
) => ({
  $or: [
    { status: "Confirmed" },

    {
      status: "Pending",

      $or: [
        { expiresAt: null },
        { expiresAt: { $gt: now } },
      ],
    },
  ],
});

export const futureDiningFilter = (
  now = new Date()
) => ({
  $and: [
    activeDiningFilter(now),

    {
      $or: [
        { endAt: { $gt: now } },

        // Legacy reservations require reconciliation.
        { endAt: null },
      ],
    },
  ],
});

export const validateDiningSchedule = ({
  venue,
  reservationDate,
  reservationTime,
  now = new Date(),
}) => {
  const date = parseCalendarDate(
    reservationDate
  );

  if (!date) {
    throw ApiError.badRequest(
      "Reservation date must use YYYY-MM-DD"
    );
  }

  if (!isValidTime(reservationTime)) {
    throw ApiError.badRequest(
      "Reservation time must use HH:mm"
    );
  }

  const today = getHotelTodayUTC(now);

  if (
    date < today ||
    date > addCalendarMonths(today, 12)
  ) {
    throw ApiError.badRequest(
      "Reservation date is outside the permitted booking period"
    );
  }

  if (
    !venue.isActive ||
    !venue.acceptsReservations
  ) {
    throw ApiError.conflict(
      "This venue is not accepting reservations"
    );
  }

  if (
    !venue.operatingDays.includes(
      date.getUTCDay()
    )
  ) {
    throw ApiError.conflict(
      "The venue is closed on the selected day"
    );
  }

  const startMinutes =
    toMinutes(reservationTime);

  const durationMinutes =
    venue.reservationDuration;

  const endMinutes =
    startMinutes + durationMinutes;

  if (
    startMinutes < toMinutes(venue.openingTime) ||
    endMinutes > toMinutes(venue.closingTime)
  ) {
    throw ApiError.badRequest(
      "The reservation must fit within venue operating hours"
    );
  }

  // Sri Lanka local time is UTC+05:30.
  const startAt = new Date(
    date.getTime() +
      (startMinutes - 330) * 60000
  );

  const endAt = new Date(
    startAt.getTime() +
      durationMinutes * 60000
  );

  if (startAt <= now) {
    throw ApiError.badRequest(
      "Reservation must start in the future"
    );
  }

  return {
    reservationDate: date,
    reservationTime,
    durationMinutes,
    startAt,
    endAt,
  };
};

export const getAvailableTables = async ({
  venueId,
  guests,
  startAt,
  endAt,
  session = null,
  excludeReservationId = null,
}) => {
  const tables = await DiningTable.find({
    venue: venueId,
    status: "Available",
    capacity: { $gte: guests },
  })
    .sort({
      capacity: 1,
      tableNumber: 1,
    })
    .session(session)
    .lean();

  const filter = {
    venue: venueId,

    $and: [
      activeDiningFilter(),

      {
        $or: [
          {
            startAt: { $lt: endAt },
            endAt: { $gt: startAt },
          },

          { startAt: null },
          { endAt: null },
        ],
      },
    ],
  };

  if (excludeReservationId) {
    filter._id = {
      $ne: excludeReservationId,
    };
  }

  const reservations =
    await DiningReservation.find(filter)
      .select("table startAt endAt")
      .session(session)
      .lean();

  // Do not oversell a venue with unresolved
  // active, unallocated reservations.
  if (
    reservations.some(
      (reservation) =>
        !reservation.table ||
        !reservation.startAt ||
        !reservation.endAt
    )
  ) {
    return [];
  }

  const occupiedTables = new Set(
    reservations.map(
      (reservation) =>
        String(reservation.table)
    )
  );

  return tables.filter(
    (table) =>
      !occupiedTables.has(
        String(table._id)
      )
  );
};

export const expireDiningHolds = async (
  venueId,
  session
) => {
  return DiningReservation.updateMany(
    {
      venue: venueId,
      status: "Pending",

      expiresAt: {
        $ne: null,
        $lte: new Date(),
      },
    },
    {
      $set: { status: "Expired" },
      $inc: { __v: 1 },
    },
    { session }
  );
};

export const effectiveDiningStatus = (
  reservation
) => {
  if (
    reservation.status === "Pending" &&
    reservation.expiresAt &&
    new Date(reservation.expiresAt) <= new Date()
  ) {
    return "Expired";
  }

  return reservation.status;
};