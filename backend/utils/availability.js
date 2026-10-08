import Booking from "../models/Booking.js";
import Room from "../models/Room.js";

const BLOCKING_BOOKING_STATUSES = [
  "Pending",
  "Confirmed",
  "Checked In",
];

/**
 * Check whether two stay periods overlap.
 *
 * existingCheckIn < requestedCheckOut
 * AND
 * existingCheckOut > requestedCheckIn
 */
const getOverlappingBookings = async (
  roomTypeId,
  checkIn,
  checkOut
) => {
  const requestedCheckIn = new Date(checkIn);
  const requestedCheckOut = new Date(checkOut);

  return Booking.find({
    roomType: roomTypeId,
    status: { $in: BLOCKING_BOOKING_STATUSES },
    checkIn: { $lt: requestedCheckOut },
    checkOut: { $gt: requestedCheckIn },
  });
};

/**
 * Returns all operational physical rooms belonging to a room type.
 *
 * Maintenance and Inactive rooms are not sellable inventory.
 */
const getOperationalRooms = async (roomTypeId) => {
  return Room.find({
    roomType: roomTypeId,
    status: "Available",
  }).sort({ roomNumber: 1 });
};

/**
 * Calculates sellable inventory for a room type.
 *
 * Every overlapping blocking booking consumes one room from the
 * room type's inventory, even if a physical room has not yet been
 * assigned to that booking.
 */
const getAvailableRoomCount = async (
  roomTypeId,
  checkIn,
  checkOut
) => {
  const [operationalRooms, overlappingBookings] = await Promise.all([
    getOperationalRooms(roomTypeId),
    getOverlappingBookings(roomTypeId, checkIn, checkOut),
  ]);

  const availableCount =
    operationalRooms.length - overlappingBookings.length;

  return Math.max(availableCount, 0);
};

/**
 * Returns whether at least one room of the requested type is available.
 */
const isRoomTypeAvailable = async (
  roomTypeId,
  checkIn,
  checkOut
) => {
  const availableCount = await getAvailableRoomCount(
    roomTypeId,
    checkIn,
    checkOut
  );

  return availableCount > 0;
};

export {
  BLOCKING_BOOKING_STATUSES,
  getOverlappingBookings,
  getOperationalRooms,
  getAvailableRoomCount,
  isRoomTypeAvailable,
};