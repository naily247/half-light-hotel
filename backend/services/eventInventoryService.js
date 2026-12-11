import EventSpace from "../models/EventSpace.js";
import EventBooking from "../models/EventBooking.js";

import ApiError from "../utils/ApiError.js";

import {
  parseCalendarDate,
  getHotelTodayUTC,
  addCalendarMonths,
  isValidTime,
} from "../utils/hotelDateTime.js";

import {
  readInteger,
} from "../utils/serviceValidation.js";

import {
  withInventoryTransaction,
} from "./inventoryService.js";

export { withInventoryTransaction };

export const lockEventSpace = async (
  eventSpaceId,
  session
) => {
  if (!session?.inTransaction()) {
    throw new Error(
      "Event inventory requires an active transaction"
    );
  }

  const space = await EventSpace.findOneAndUpdate(
    {
      _id: eventSpaceId,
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

  if (!space) {
    throw ApiError.notFound(
      "Event space not found"
    );
  }

  return space;
};

function toHotelTimestamp(date, time) {
  const [hours, minutes] =
    time.split(":").map(Number);

  return new Date(
    date.getTime() +
    (hours * 60 + minutes - 330) * 60000
  );
}

export const validateEventSchedule = ({
  eventDate,
  startTime,
  endTime,
  setupMinutes = 60,
  teardownMinutes = 60,
  now = new Date(),
}) => {
  const date = parseCalendarDate(eventDate);

  if (!date) {
    throw ApiError.badRequest(
      "Event date must use YYYY-MM-DD"
    );
  }

  const today = getHotelTodayUTC(now);

  if (
    date < today ||
    date > addCalendarMonths(today, 24)
  ) {
    throw ApiError.badRequest(
      "Event date is outside the permitted booking period"
    );
  }

  if (
    !isValidTime(startTime) ||
    !isValidTime(endTime)
  ) {
    throw ApiError.badRequest(
      "Event times must use HH:mm"
    );
  }

  const setup = readInteger(
    setupMinutes,
    "setup duration",
    0,
    720
  );

  const teardown = readInteger(
    teardownMinutes,
    "teardown duration",
    0,
    720
  );

  const startAt =
    toHotelTimestamp(date, startTime);

  const endAt =
    toHotelTimestamp(date, endTime);

  if (endAt <= startAt) {
    throw ApiError.badRequest(
      "Event end time must be after its start time"
    );
  }

  const reservedFrom = new Date(
    startAt.getTime() - setup * 60000
  );

  const reservedUntil = new Date(
    endAt.getTime() + teardown * 60000
  );

  if (reservedFrom <= now) {
    throw ApiError.badRequest(
      "The event setup period must start in the future"
    );
  }

  return {
    eventDate: date,
    startAt,
    endAt,
    reservedFrom,
    reservedUntil,
    setupMinutes: setup,
    teardownMinutes: teardown,
  };
};

export const getEventConflictFilter = ({
  eventSpaceId,
  reservedFrom,
  reservedUntil,
  excludeBookingId = null,
}) => {
  const filter = {
    eventSpace: eventSpaceId,

    $or: [
      {
        status: "Confirmed",
        reservedFrom: {
          $lt: reservedUntil,
        },
        reservedUntil: {
          $gt: reservedFrom,
        },
      },

      {
        status: "In Progress",
        reservedFrom: {
          $lt: reservedUntil,
        },

        $or: [
          {
            reservedUntil: {
              $gt: reservedFrom,
            },
          },

          {
            reservedUntil: {
              $lte: new Date(),
            },
          },
        ],
      },
    ],
  };

  if (excludeBookingId) {
    filter._id = {
      $ne: excludeBookingId,
    };
  }

  return filter;
};

export const isEventSpaceAvailable = async ({
  eventSpaceId,
  reservedFrom,
  reservedUntil,
  session = null,
  excludeBookingId = null,
}) => {
  const conflict =
    await EventBooking.exists(
      getEventConflictFilter({
        eventSpaceId,
        reservedFrom,
        reservedUntil,
        excludeBookingId,
      })
    ).session(session);

  return !conflict;
};

export const assertEventSpaceAvailable =
  async (options) => {
    const available =
      await isEventSpaceAvailable(options);

    if (!available) {
      throw ApiError.conflict(
        "The event space is already reserved during the selected period, including setup and teardown"
      );
    }
  };