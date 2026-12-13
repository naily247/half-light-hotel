import mongoose from "mongoose";

import env from "../config/env.js";

import connectDB, {
  disconnectDB,
} from "../config/db.js";

import Room from "../models/Room.js";
import RoomType from "../models/RoomType.js";
import Booking from "../models/Booking.js";
import accommodationCatalog from
  "../config/accommodationCatalog.js";

// ---------------------------------------------------------
// COMMAND OPTIONS
// ---------------------------------------------------------

const shouldApply =
  process.argv.includes("--apply");

// ---------------------------------------------------------
// BASE ROOM AMENITIES
// ---------------------------------------------------------

const roomTypeDefinitions =
  accommodationCatalog.map(
    ({
      legacySlug,
      ...definition
    }) => ({
      ...definition,
      images: [],
    })
  );

// ---------------------------------------------------------
// DATABASE INVENTORY STATUS
// ---------------------------------------------------------

const getInventoryStatus = async (
  session = null
) => {
  // Sequential operations are intentional for transactions.
  const roomTypes = await RoomType
    .countDocuments({})
    .session(session);

  const rooms = await Room
    .countDocuments({})
    .session(session);

  const bookings = await Booking
    .countDocuments({})
    .session(session);

  return {
    roomTypes,
    rooms,
    bookings,
  };
};

const isInventoryEmpty = (status) => {
  return (
    status.roomTypes === 0 &&
    status.rooms === 0 &&
    status.bookings === 0
  );
};

// ---------------------------------------------------------
// SAFE INITIAL INVENTORY SEEDING
// ---------------------------------------------------------

const seedRooms = async () => {
  let session = null;

  try {
    if (env.IS_PRODUCTION) {
      throw new Error(
        "Room seeding is disabled in production"
      );
    }

    await connectDB();

    const existingInventory =
      await getInventoryStatus();

    console.log(
      "\nHALF LIGHT — ROOM INVENTORY SEED"
    );

    console.log(
      `Mode: ${shouldApply ? "APPLY" : "PREVIEW"}`
    );

    console.table([
      {
        collection: "Room types",
        records: existingInventory.roomTypes,
      },
      {
        collection: "Rooms",
        records: existingInventory.rooms,
      },
      {
        collection: "Bookings",
        records: existingInventory.bookings,
      },
    ]);

    // Never delete or overwrite existing inventory.
    if (!isInventoryEmpty(existingInventory)) {
      console.log(
        "Existing inventory or booking records detected."
      );

      console.log(
        "Seeding skipped to protect database relationships."
      );

      console.log(
        "No database changes were made."
      );

      return;
    }

    const plannedRoomCount =
      roomTypeDefinitions.reduce(
        (total, type) =>
          total + type.inventory.length,
        0
      );

    console.log(
      `Planned room types: ${roomTypeDefinitions.length}`
    );

    console.log(
      `Planned rooms: ${plannedRoomCount}`
    );

    if (!shouldApply) {
      console.log(
        "Preview only. No database changes were made."
      );

      return;
    }

    // Ensure model initialization and indexes are ready.
    await RoomType.init();
    await Room.init();

    session = await mongoose.startSession();

    await session.withTransaction(async () => {
      const currentInventory =
        await getInventoryStatus(session);

      if (!isInventoryEmpty(currentInventory)) {
        throw new Error(
          "Inventory changed before seeding could begin"
        );
      }

      for (const definition of roomTypeDefinitions) {
        const {
          inventory,
          ...roomTypeData
        } = definition;

        const [roomType] =
          await RoomType.create(
            [roomTypeData],
            { session }
          );

        const rooms = inventory.map(
          (roomNumber) => ({
            roomNumber,
            roomType: roomType._id,

            floor: Math.floor(
              Number(roomNumber) / 100
            ),

            status: "Available",
            notes: "",
          })
        );

        await Room.insertMany(
          rooms,
          { session }
        );
      }
    });

    console.log(
      "Room inventory created successfully."
    );

    console.log(
      `${roomTypeDefinitions.length} room types and ${plannedRoomCount} rooms created.`
    );
  } catch (error) {
    console.error(
      "[Room Seed] Operation failed:",
      error.name
    );

    process.exitCode = 1;
  } finally {
    if (session) {
      await session.endSession();
    }

    try {
      await disconnectDB();
    } catch (error) {
      console.error(
        "[Room Seed] Database cleanup failed:",
        error.name
      );

      process.exitCode = 1;
    }
  }
};

seedRooms();