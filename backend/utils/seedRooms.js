import dotenv from "dotenv";
import mongoose from "mongoose";

import connectDB from "../config/db.js";
import RoomType from "../models/RoomType.js";
import Room from "../models/Room.js";

dotenv.config();

const standardAmenities = [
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

const roomTypes = [
  {
    name: "The Standard",
    slug: "the-standard",
    description:
      "A refined and comfortable room designed for a calm, contemporary stay at Half Light.",
    capacity: 2,
    bedType: "Queen",
    roomSize: 25,
    amenities: standardAmenities,
    pricePerNight: 24000,
    images: [],
    featured: false,
    isActive: true,
  },
  {
    name: "The Corner",
    slug: "the-corner",
    description:
      "A spacious corner room with added privacy and a generous layout for a relaxed stay.",
    capacity: 2,
    bedType: "King",
    roomSize: 31,
    amenities: standardAmenities,
    pricePerNight: 31500,
    images: [],
    featured: true,
    isActive: true,
  },
  {
    name: "The Studio",
    slug: "the-studio",
    description:
      "A larger studio-style room with flexible sleeping space for couples, friends, or small families.",
    capacity: 3,
    bedType: "King + Sofa Bed",
    roomSize: 38,
    amenities: standardAmenities,
    pricePerNight: 42000,
    images: [],
    featured: true,
    isActive: true,
  },
  {
    name: "Half Light Suite",
    slug: "half-light-suite",
    description:
      "The hotel's most spacious accommodation, offering an elevated Half Light stay with additional living space.",
    capacity: 4,
    bedType: "King + Sofa Bed",
    roomSize: 52,
    amenities: standardAmenities,
    pricePerNight: 58000,
    images: [],
    featured: true,
    isActive: true,
  },
];

const createPhysicalRooms = (createdRoomTypes) => {
  const roomTypeMap = {};

  createdRoomTypes.forEach((roomType) => {
    roomTypeMap[roomType.slug] = roomType._id;
  });

  /*
   * Half Light has 28 physical rooms:
   *
   * Floor 1: 101 - 110
   * Floor 2: 201 - 210
   * Floor 3: 301 - 308
   *
   * Room type totals:
   * The Standard     = 12
   * The Corner       = 8
   * The Studio       = 6
   * Half Light Suite = 2
   */

  const roomMapping = [
    // Floor 1
    { roomNumber: "101", type: "the-standard", floor: 1 },
    { roomNumber: "102", type: "the-standard", floor: 1 },
    { roomNumber: "103", type: "the-standard", floor: 1 },
    { roomNumber: "104", type: "the-standard", floor: 1 },
    { roomNumber: "105", type: "the-standard", floor: 1 },
    { roomNumber: "106", type: "the-standard", floor: 1 },
    { roomNumber: "107", type: "the-corner", floor: 1 },
    { roomNumber: "108", type: "the-corner", floor: 1 },
    { roomNumber: "109", type: "the-corner", floor: 1 },
    { roomNumber: "110", type: "the-corner", floor: 1 },

    // Floor 2
    { roomNumber: "201", type: "the-standard", floor: 2 },
    { roomNumber: "202", type: "the-standard", floor: 2 },
    { roomNumber: "203", type: "the-standard", floor: 2 },
    { roomNumber: "204", type: "the-standard", floor: 2 },
    { roomNumber: "205", type: "the-corner", floor: 2 },
    { roomNumber: "206", type: "the-corner", floor: 2 },
    { roomNumber: "207", type: "the-studio", floor: 2 },
    { roomNumber: "208", type: "the-studio", floor: 2 },
    { roomNumber: "209", type: "the-studio", floor: 2 },
    { roomNumber: "210", type: "the-studio", floor: 2 },

    // Floor 3
    { roomNumber: "301", type: "the-standard", floor: 3 },
    { roomNumber: "302", type: "the-standard", floor: 3 },
    { roomNumber: "303", type: "the-corner", floor: 3 },
    { roomNumber: "304", type: "the-corner", floor: 3 },
    { roomNumber: "305", type: "the-studio", floor: 3 },
    { roomNumber: "306", type: "the-studio", floor: 3 },
    { roomNumber: "307", type: "half-light-suite", floor: 3 },
    { roomNumber: "308", type: "half-light-suite", floor: 3 },
  ];

  return roomMapping.map((room) => ({
    roomNumber: room.roomNumber,
    roomType: roomTypeMap[room.type],
    floor: room.floor,
    status: "Available",
    notes: "",
  }));
};

const seedRooms = async () => {
  try {
    await connectDB();

    console.log("Connected to MongoDB.");
    console.log("Starting Half Light room seed...");

    /*
     * Clear the temporary/testing room inventory first.
     *
     * Rooms are deleted before RoomTypes because Room documents
     * reference RoomType documents.
     */
    await Room.deleteMany({});
    await RoomType.deleteMany({});

    console.log("Existing room inventory cleared.");

    const createdRoomTypes = await RoomType.insertMany(roomTypes);

    console.log(`${createdRoomTypes.length} room types created.`);

    const physicalRooms = createPhysicalRooms(createdRoomTypes);

    const createdRooms = await Room.insertMany(physicalRooms);

    console.log(`${createdRooms.length} physical rooms created.`);

    const roomCounts = physicalRooms.reduce((counts, room) => {
      const roomType = createdRoomTypes.find(
        (type) => type._id.toString() === room.roomType.toString()
      );

      if (roomType) {
        counts[roomType.name] = (counts[roomType.name] || 0) + 1;
      }

      return counts;
    }, {});

    console.log("\nRoom inventory summary:");

    Object.entries(roomCounts).forEach(([name, count]) => {
      console.log(`${name}: ${count}`);
    });

    console.log(`Total physical rooms: ${createdRooms.length}`);
    console.log("\nHalf Light room seed completed successfully.");
  } catch (error) {
    console.error(`Room seed failed: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedRooms();