import Booking from "../models/Booking.js";

const generateBookingReference = async () => {
  const currentYear = new Date().getFullYear();

  const prefix = `HL-${currentYear}-`;

  const latestBooking = await Booking.findOne({
    bookingReference: {
      $regex: `^${prefix}`,
    },
  })
    .sort({ bookingReference: -1 })
    .select("bookingReference");

  let nextNumber = 1;

  if (latestBooking) {
    const lastNumber = Number(
      latestBooking.bookingReference.split("-")[2]
    );

    if (!Number.isNaN(lastNumber)) {
      nextNumber = lastNumber + 1;
    }
  }

  const paddedNumber = String(nextNumber).padStart(4, "0");

  return `${prefix}${paddedNumber}`;
};

export default generateBookingReference;