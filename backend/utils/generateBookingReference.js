import Booking from "../models/Booking.js";
import Counter from "../models/Counter.js";

import {
  getHotelDate,
} from "./hotelDateTime.js";

const generateBookingReference = async (
  session = null
) => {
  const year = getHotelDate().slice(
    0,
    4
  );

  const prefix = `HL-${year}-`;

  const existingReferences =
    await Booking.find({
      bookingReference: {
        $regex: `^${prefix}\\d+$`,
      },
    })
      .select("bookingReference")
      .session(session)
      .lean();

  const highestExistingNumber =
    existingReferences.reduce(
      (highest, booking) => {
        const value = Number(
          booking.bookingReference
            .split("-")
            .at(-1)
        );

        if (
          !Number.isSafeInteger(value) ||
          value < 0
        ) {
          return highest;
        }

        return Math.max(
          highest,
          value
        );
      },
      0
    );

  const counterId =
    `booking-${year}`;

  const counter =
    await Counter.findOneAndUpdate(
      {
        _id: counterId,
      },

      [
        {
          $set: {
            sequence: {
              $add: [
                {
                  $max: [
                    {
                      $ifNull: [
                        "$sequence",
                        0,
                      ],
                    },
                    highestExistingNumber,
                  ],
                },
                1,
              ],
            },
          },
        },
      ],

      {
        returnDocument: "after",
        upsert: true,
        session,
        updatePipeline: true,
      }
    );

  return `${prefix}${String(
    counter.sequence
  ).padStart(4, "0")}`;
};

export default generateBookingReference;