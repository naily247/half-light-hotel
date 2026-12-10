import mongoose from "mongoose";

import env from "../config/env.js";

import connectDB, {
  disconnectDB,
} from "../config/db.js";

import accommodationCatalog from
  "../config/accommodationCatalog.js";

import RoomType from "../models/RoomType.js";
import Room from "../models/Room.js";
import Booking from "../models/Booking.js";
import Guest from "../models/Guest.js";
import Counter from "../models/Counter.js";
import HousekeepingTask from
  "../models/HousekeepingTask.js";

import {
  normalizeEmail,
  isValidEmail,
  isValidString,
} from "./validation.js";

import {
  getHotelTodayUTC,
} from "./hotelDateTime.js";

import {
  getActiveBookingFilter,
  lockRoomType,
} from "../services/inventoryService.js";

const shouldApply =
  process.argv.includes("--apply");

// ---------------------------------------------------------
// PREPARE MIGRATION
// ---------------------------------------------------------

const prepareMigration = async (
  session = null
) => {
  const plans = [];
  const blockers = [];

  for (const definition of
    accommodationCatalog) {
    const candidates =
      await RoomType.find({
        slug: {
          $in: [
            definition.legacySlug,
            definition.slug,
          ],
        },
      }).session(session);

    if (candidates.length !== 1) {
      blockers.push(
        `Expected one category for ${definition.name}; found ${candidates.length}`
      );

      continue;
    }

    const existing = candidates[0];

    const conflictingName =
      await RoomType.exists({
        _id: {
          $ne: existing._id,
        },
        name: definition.name,
      }).session(session);

    if (conflictingName) {
      blockers.push(
        `Duplicate category name: ${definition.name}`
      );

      continue;
    }

    const physicalRoomCount =
      await Room.countDocuments({
        roomType: existing._id,
      }).session(session);

    const capacityConflicts =
      await Booking.countDocuments({
        roomType: existing._id,

        $and: [
          getActiveBookingFilter(),

          {
            $or: [
              {
                status: "Checked In",
              },
              {
                checkOut: {
                  $gt: getHotelTodayUTC(),
                },
              },
            ],
          },
        ],

        $expr: {
          $gt: [
            {
              $add: [
                "$adults",
                {
                  $ifNull: [
                    "$children",
                    0,
                  ],
                },
              ],
            },
            definition.capacity,
          ],
        },
      }).session(session);

    if (capacityConflicts > 0) {
      blockers.push(
        `${definition.name}: ${capacityConflicts} active booking(s) exceed the proposed capacity`
      );
    }

    plans.push({
      existing,
      definition,
      physicalRoomCount,
    });
  }

  return {
    plans,
    blockers,
  };
};

// ---------------------------------------------------------
// DISPLAY PREVIEW
// ---------------------------------------------------------

const printPreview = ({
  plans,
  blockers,
}) => {
  console.log(
    "\nHALF LIGHT — ACCOMMODATION MIGRATION"
  );

  console.log(
    `Mode: ${shouldApply ? "APPLY" : "PREVIEW"}`
  );

  console.table(
    plans.map(
      ({
        existing,
        definition,
        physicalRoomCount,
      }) => ({
        from: existing.name,
        to: definition.name,

        capacity:
          `${existing.capacity} → ${definition.capacity}`,

        size:
          `${existing.roomSize} → ${definition.roomSize}`,

        rooms: physicalRoomCount,

        rate: existing.pricePerNight,
      })
    )
  );

  if (blockers.length) {
    console.log(
      "\nMigration blockers:"
    );

    for (const blocker of blockers) {
      console.log(`- ${blocker}`);
    }
  }
};

// ---------------------------------------------------------
// RECONCILE LEGACY GUESTS
// ---------------------------------------------------------

const reconcileGuests = async (
  session
) => {
  let linkedBookings = 0;
  let skippedBookings = 0;

  const bookings = await Booking.find({
    guest: null,
  })
    .sort({
      createdAt: -1,
    })
    .session(session);

  for (const booking of bookings) {
    if (
      !isValidEmail(booking.email) ||
      !isValidString(booking.guestName, {
        min: 1,
        max: 100,
      }) ||
      !isValidString(booking.phone, {
        min: 1,
        max: 30,
      })
    ) {
      skippedBookings++;
      continue;
    }

    const email =
      normalizeEmail(booking.email);

    const guest =
      await Guest.findOneAndUpdate(
        { email },

        {
          $setOnInsert: {
            name:
              booking.guestName.trim(),

            email,

            phone:
              booking.phone.trim(),

            isActive: true,
          },
        },

        {
          returnDocument: "after",
          upsert: true,
          runValidators: true,
          session,
        }
      );

    await Booking.updateOne(
      {
        _id: booking._id,
        guest: null,
      },
      {
        $set: {
          guest: guest._id,
        },
        $inc: {
          __v: 1,
        },
      },
      { session }
    );

    linkedBookings++;
  }

  return {
    linkedBookings,
    skippedBookings,
  };
};

// ---------------------------------------------------------
// APPLY MIGRATION
// ---------------------------------------------------------

const applyMigration = async (
  session
) => {
  const initial =
    await prepareMigration(session);

  if (initial.blockers.length) {
    throw new Error(
      "Migration blocked by existing accommodation records"
    );
  }

  const ids = initial.plans
    .map(
      (plan) =>
        String(plan.existing._id)
    )
    .sort();

  for (const id of ids) {
    await lockRoomType(
      id,
      session
    );
  }

  const {
    plans,
    blockers,
  } = await prepareMigration(
    session
  );

  if (blockers.length) {
    throw new Error(
      "Migration validation failed"
    );
  }

  for (const {
    existing,
    definition,
  } of plans) {
    // Preserve historical category names before
    // renaming existing RoomType documents.
    await Booking.updateMany(
      {
        roomType: existing._id,

        $or: [
          {
            roomTypeName: "",
          },
          {
            roomTypeName: null,
          },
          {
            roomTypeName: {
              $exists: false,
            },
          },
        ],
      },

      {
        $set: {
          roomTypeName:
            existing.name,
        },

        $inc: {
          __v: 1,
        },
      },

      { session }
    );

    const {
      legacySlug,
      inventory,
      pricePerNight,
      isActive,
      ...updatedFields
    } = definition;

    // Preserve existing prices and activation status.
    // Existing image metadata is not overwritten.
    Object.assign(
      existing,
      updatedFields
    );

    await existing.save({
      session,
    });
  }

  // Existing rooms have no stored housekeeping
  // status because this is a newly introduced field.
  await Room.updateMany(
    {
      housekeepingStatus: {
        $exists: false,
      },
    },
    {
      $set: {
        housekeepingStatus:
          "Inspection Required",
      },
    },
    { session }
  );

  const guestResult =
    await reconcileGuests(session);

  // Release legacy pending requests whose stay
  // has already ended.
  const expired =
    await Booking.updateMany(
      {
        status: "Pending",
        expiresAt: null,

        checkOut: {
          $lte: getHotelTodayUTC(),
        },
      },
      {
        $set: {
          status: "Expired",
        },

        $inc: {
          __v: 1,
        },
      },
      { session }
    );

  // Give future legacy requests a defined hold
  // period instead of blocking inventory forever.
  const legacyHolds =
    await Booking.updateMany(
      {
        status: "Pending",
        expiresAt: null,

        checkOut: {
          $gt: getHotelTodayUTC(),
        },
      },
      {
        $set: {
          expiresAt: new Date(
            Date.now() +
              24 * 60 * 60 * 1000
          ),
        },

        $inc: {
          __v: 1,
        },
      },
      { session }
    );

  // Ensure every unoccupied room requiring an
  // initial inspection has a housekeeping task.
  const inspectionRooms =
    await Room.find({
      status: {
        $ne: "Inactive",
      },

      housekeepingStatus:
        "Inspection Required",
    }).session(session);

  let inspectionTasksCreated = 0;

  for (const room of inspectionRooms) {
    const occupied =
      await Booking.exists({
        room: room._id,
        status: "Checked In",
      }).session(session);

    if (occupied) {
      continue;
    }

    const existingTask =
      await HousekeepingTask.exists({
        room: room._id,

        status: {
          $in: [
            "Pending",
            "In Progress",
            "Inspection Required",
          ],
        },
      }).session(session);

    if (!existingTask) {
      await HousekeepingTask.create(
        [
          {
            room: room._id,
            type: "Inspection",

            status:
              "Inspection Required",

            priority: "Normal",

            notes:
              "Initial room inspection following accommodation migration.",
          },
        ],

        { session }
      );

      inspectionTasksCreated++;
    }
  }

  return {
    updatedCategories: plans.length,

    ...guestResult,

    expiredLegacyBookings:
      expired.modifiedCount,

    initializedLegacyHolds:
      legacyHolds.modifiedCount,

    inspectionTasksCreated,
  };
};

// ---------------------------------------------------------
// EXECUTION
// ---------------------------------------------------------

const migrateAccommodation =
  async () => {
    let session;

    try {
      if (env.IS_PRODUCTION) {
        throw new Error(
          "Run this migration only in the intended development database"
        );
      }

      await connectDB();

      const preview =
        await prepareMigration();

      printPreview(preview);

      if (preview.blockers.length) {
        process.exitCode = 1;
        return;
      }

      const [
        roomTypes,
        rooms,
        bookings,
        guests,
        unlinkedBookings,
      ] = await Promise.all([
        RoomType.countDocuments(),
        Room.countDocuments(),
        Booking.countDocuments(),
        Guest.countDocuments(),

        Booking.countDocuments({
          guest: null,
        }),
      ]);

      console.table({
        roomTypes,
        rooms,
        bookings,
        guests,
        unlinkedBookings,
      });

      if (!shouldApply) {
        console.log(
          "Preview complete. No accommodation records changed."
        );

        return;
      }

      await Guest.init();
      await Counter.init();
      await HousekeepingTask.init();

      session =
        await mongoose.startSession();

      let result;

      await session.withTransaction(
        async () => {
          result =
            await applyMigration(
              session
            );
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

      console.log(
        "\nAccommodation migration completed."
      );

      console.table(result);

      console.log(
        "Existing room and booking identifiers preserved."
      );

    } catch (error) {
      console.error(
        "[Migration]",
        error.message
      );

      process.exitCode = 1;
    } finally {
      if (session) {
        await session.endSession();
      }

      await disconnectDB();
    }
  };

migrateAccommodation();