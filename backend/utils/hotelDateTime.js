// ---------------------------------------------------------
// HOTEL DATE AND TIME CONFIGURATION
// ---------------------------------------------------------

export const HOTEL_TIMEZONE = "Asia/Colombo";

const DAY_MS = 24 * 60 * 60 * 1000;

const hotelDateFormatter = new Intl.DateTimeFormat(
  "en-GB",
  {
    timeZone: HOTEL_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }
);

// ---------------------------------------------------------
// STRICT CALENDAR DATE PARSING
// ---------------------------------------------------------

export const parseCalendarDate = (value) => {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return null;
  }

  const [year, month, day] = value
    .split("-")
    .map(Number);

  if (
    year < 1000 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return null;
  }

  const date = new Date(
    Date.UTC(year, month - 1, day)
  );

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
};

// ---------------------------------------------------------
// STRICT TIME VALIDATION
// ---------------------------------------------------------

export const isValidTime = (value) => {
  return (
    typeof value === "string" &&
    /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)
  );
};

// ---------------------------------------------------------
// HOTEL LOCAL CALENDAR DATE
// ---------------------------------------------------------

export const getHotelDate = (
  now = new Date()
) => {
  const parts = hotelDateFormatter.formatToParts(now);

  const values = Object.fromEntries(
    parts.map(({ type, value }) => [
      type,
      value,
    ])
  );

  return `${values.year}-${values.month}-${values.day}`;
};

export const getHotelTodayUTC = (
  now = new Date()
) => {
  return parseCalendarDate(
    getHotelDate(now)
  );
};

// ---------------------------------------------------------
// CALENDAR DATE FORMATTING
// ---------------------------------------------------------

export const formatCalendarDate = (date) => {
  if (
    !(date instanceof Date) ||
    Number.isNaN(date.getTime())
  ) {
    return null;
  }

  return date.toISOString().slice(0, 10);
};

// ---------------------------------------------------------
// CALENDAR DAY ARITHMETIC
// ---------------------------------------------------------

export const addCalendarDays = (
  date,
  days
) => {
  if (
    !(date instanceof Date) ||
    Number.isNaN(date.getTime()) ||
    !Number.isSafeInteger(days)
  ) {
    return null;
  }

  const result = new Date(date.getTime());

  result.setUTCDate(
    result.getUTCDate() + days
  );

  return result;
};

// ---------------------------------------------------------
// CALENDAR MONTH ARITHMETIC
// Prevents month-end rollover issues.
// ---------------------------------------------------------

export const addCalendarMonths = (
  date,
  months
) => {
  if (
    !(date instanceof Date) ||
    Number.isNaN(date.getTime()) ||
    !Number.isSafeInteger(months)
  ) {
    return null;
  }

  const result = new Date(date.getTime());

  const originalDay = result.getUTCDate();

  result.setUTCDate(1);

  result.setUTCMonth(
    result.getUTCMonth() + months
  );

  const lastDayOfTargetMonth = new Date(
    Date.UTC(
      result.getUTCFullYear(),
      result.getUTCMonth() + 1,
      0
    )
  ).getUTCDate();

  result.setUTCDate(
    Math.min(originalDay, lastDayOfTargetMonth)
  );

  return result;
};

// ---------------------------------------------------------
// CALENDAR DAY DIFFERENCE
// ---------------------------------------------------------

export const differenceInCalendarDays = (
  startDate,
  endDate
) => {
  if (
    !(startDate instanceof Date) ||
    !(endDate instanceof Date) ||
    Number.isNaN(startDate.getTime()) ||
    Number.isNaN(endDate.getTime())
  ) {
    return null;
  }

  const start = Date.UTC(
    startDate.getUTCFullYear(),
    startDate.getUTCMonth(),
    startDate.getUTCDate()
  );

  const end = Date.UTC(
    endDate.getUTCFullYear(),
    endDate.getUTCMonth(),
    endDate.getUTCDate()
  );

  return (end - start) / DAY_MS;
};