import {
  parseCalendarDate,
  getHotelTodayUTC,
  addCalendarMonths,
  differenceInCalendarDays,
} from "./hotelDateTime.js";

// ---------------------------------------------------------
// ACCOMMODATION BOOKING POLICIES
// ---------------------------------------------------------

const MAX_STAY_NIGHTS = 14;
const MAX_ADVANCE_MONTHS = 12;

// ---------------------------------------------------------
// STAY DATE VALIDATION
// ---------------------------------------------------------

const validateStayDates = (
  checkIn,
  checkOut,
  now = new Date()
) => {
  const checkInDate = parseCalendarDate(checkIn);
  const checkOutDate = parseCalendarDate(checkOut);

  // Validate calendar date formats.
  if (!checkInDate || !checkOutDate) {
    return {
      valid: false,
      message:
        "Check-in and check-out must use YYYY-MM-DD format",
    };
  }

  // Use the hotel's Sri Lankan calendar date.
  const today = getHotelTodayUTC(now);

  // Prevent bookings in the past.
  if (checkInDate < today) {
    return {
      valid: false,
      message: "Check-in date cannot be in the past",
    };
  }

  // Check-out must occur after check-in.
  if (checkOutDate <= checkInDate) {
    return {
      valid: false,
      message:
        "Check-out date must be after check-in date",
    };
  }

  // Calculate the number of accommodation nights.
  const totalNights = differenceInCalendarDays(
    checkInDate,
    checkOutDate
  );

  if (totalNights < 1) {
    return {
      valid: false,
      message: "Booking must be for at least one night",
    };
  }

  // Enforce the maximum stay duration.
  if (totalNights > MAX_STAY_NIGHTS) {
    return {
      valid: false,
      message:
        `A stay cannot exceed ${MAX_STAY_NIGHTS} nights`,
    };
  }

  // Calculate the advance booking boundary.
  const maximumAdvanceDate = addCalendarMonths(
    today,
    MAX_ADVANCE_MONTHS
  );

  if (checkInDate > maximumAdvanceDate) {
    return {
      valid: false,
      message:
        `Bookings can only be made up to ${MAX_ADVANCE_MONTHS} months in advance`,
    };
  }

  // Preserve the existing successful response structure.
  return {
    valid: true,
    checkInDate,
    checkOutDate,
    totalNights,
  };
};

export {
  MAX_STAY_NIGHTS,
  MAX_ADVANCE_MONTHS,
  validateStayDates,
};