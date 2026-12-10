import Booking from "../models/Booking.js";

import {
  BLOCKING_BOOKING_STATUSES,
  getActiveBookingFilter,
  getOperationalRooms,
  getAvailableRooms,
} from "../services/inventoryService.js";

export const getOverlappingBookings = async (
  roomTypeId,
  checkIn,
  checkOut,
  session = null
) => {
  return Booking.find({
    roomType: roomTypeId,

    $and: [
      getActiveBookingFilter(),

      {
        $or: [
          {
            checkIn: {
              $lt: new Date(checkOut),
            },

            checkOut: {
              $gt: new Date(checkIn),
            },
          },

          {
            status: "Checked In",

            checkIn: {
              $lt: new Date(checkOut),
            },
          },
        ],
      },
    ],
  }).session(session);
};

export const getAvailableRoomCount = async (
  roomTypeId,
  checkIn,
  checkOut,
  options = {}
) => {
  const rooms =
    await getAvailableRooms(
      roomTypeId,
      checkIn,
      checkOut,
      options
    );

  return rooms.length;
};

export const isRoomTypeAvailable = async (
  roomTypeId,
  checkIn,
  checkOut,
  options = {}
) => {
  const count =
    await getAvailableRoomCount(
      roomTypeId,
      checkIn,
      checkOut,
      options
    );

  return count > 0;
};

export {
  BLOCKING_BOOKING_STATUSES,
  getOperationalRooms,
};