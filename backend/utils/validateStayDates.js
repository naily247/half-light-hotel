const MAX_STAY_NIGHTS = 14;
const MAX_ADVANCE_MONTHS = 12;

const parseDateOnly = (value) => {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return null;
  }

  const [year, month, day] = value.split("-").map(Number);

  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
};

const getTodayUTC = () => {
  const now = new Date();

  return new Date(
    Date.UTC(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    )
  );
};

const addMonthsUTC = (date, months) => {
  const result = new Date(date);

  result.setUTCMonth(result.getUTCMonth() + months);

  return result;
};

const validateStayDates = (checkIn, checkOut) => {
  const checkInDate = parseDateOnly(checkIn);
  const checkOutDate = parseDateOnly(checkOut);

  if (!checkInDate || !checkOutDate) {
    return {
      valid: false,
      message: "Check-in and check-out must use YYYY-MM-DD format",
    };
  }

  const today = getTodayUTC();

  if (checkInDate < today) {
    return {
      valid: false,
      message: "Check-in date cannot be in the past",
    };
  }

  if (checkOutDate <= checkInDate) {
    return {
      valid: false,
      message: "Check-out date must be after check-in date",
    };
  }

  const millisecondsPerDay = 1000 * 60 * 60 * 24;

  const totalNights =
    (checkOutDate.getTime() - checkInDate.getTime()) /
    millisecondsPerDay;

  if (totalNights < 1) {
    return {
      valid: false,
      message: "Booking must be for at least one night",
    };
  }

  if (totalNights > MAX_STAY_NIGHTS) {
    return {
      valid: false,
      message: `A stay cannot exceed ${MAX_STAY_NIGHTS} nights`,
    };
  }

  const maximumAdvanceDate = addMonthsUTC(
    today,
    MAX_ADVANCE_MONTHS
  );

  if (checkInDate > maximumAdvanceDate) {
    return {
      valid: false,
      message:
        "Bookings can only be made up to 12 months in advance",
    };
  }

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