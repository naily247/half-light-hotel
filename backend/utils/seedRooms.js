import mongoose from "mongoose";

import env from "../config/env.js";

import connectDB, {
  disconnectDB,
} from "../config/db.js";

import Room from "../models/Room.js";
import RoomType from "../models/RoomType.js";
import Booking from "../models/Booking.js";

// ---------------------------------------------------------
// COMMAND OPTIONS
// ---------------------------------------------------------

const shouldApply =
  process.argv.includes("--apply");

// ---------------------------------------------------------
// BASE ROOM AMENITIES
// ---------------------------------------------------------

const commonAmenities = [
  "WiFi",
  "Air Conditioning",
  "Smart TV",
  "Private Bathroom",
  "Rain Shower",
  "Tea/Coffee",
  "Mini Fridge",
  "Safe",
  "Workspace",
  "Hair Dryer",
  "Toiletries",
  "Housekeeping",
];

// ---------------------------------------------------------
// INITIAL ACCOMMODATION INVENTORY
// ---------------------------------------------------------

const roomTypeDefinitions = [
  {
    name: "The Standard",
    slug: "the-standard",

    description:
      "A refined and comfortable room designed for a calm, contemporary stay at Half Light.",

    capacity: 2,
    bedType: "Queen",
    roomSize: 25,
    pricePerNight: 24000,

    amenities: commonAmenities,
    images: [],
    featured: false,
    isActive: true,

    inventory: [
      "101", "102", "103", "104",
      "105", "106", "107", "108",
      "109", "110", "201", "202",
    ],
  },

  {
    name: "The Corner",
    slug: "the-corner",

    description:
      "A spacious corner room with added privacy and a generous layout for a relaxed stay.",

    capacity: 2,
    bedType: "King",
    roomSize: 31,
    pricePerNight: 31500,

    amenities: commonAmenities,
    images: [],
    featured: true,
    isActive: true,

    inventory: [
      "203", "204", "205", "206",
      "207", "208", "209", "210",
    ],
  },

  {
    name: "The Studio",
    slug: "the-studio",

    description:
      "A larger studio-style room with flexible sleeping space for couples, friends, or small families.",

    capacity: 3,
    bedType: "King + Sofa Bed",
    roomSize: 38,
    pricePerNight: 42000,

    amenities: commonAmenities,
    images: [],
    featured: true,
    isActive: true,

    inventory: [
      "301", "302", "303",
      "304", "305", "306",
    ],
  },

  {
    name: "Half Light Suite",
    slug: "half-light-suite",

    description:
      "The hotel's most spacious accommodation, offering an elevated Half Light stay with additional living space.",

    capacity: 4,
    bedType: "King + Sofa Bed",
    roomSize: 52,
    pricePerNight: 58000,

    amenities: commonAmenities,
    images: [],
    featured: true,
    isActive: true,

    inventory: [
      "307", "308",
    ],
  },
];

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