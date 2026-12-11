export const HOTEL_TIMEZONE = "Asia/Colombo";

// ---------------------------------------------------------
// CURRENCY FORMATTING
// ---------------------------------------------------------

const moneyFormatter = new Intl.NumberFormat(
  "en-LK",
  {
    style: "currency",
    currency: "LKR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }
);

export function formatMoney(value) {
  if (
    value === null ||
    value === undefined ||
    value === "" ||
    !Number.isFinite(Number(value))
  ) {
    return "—";
  }

  return moneyFormatter.format(
    Number(value)
  );
}

// ---------------------------------------------------------
// NUMBER FORMATTING
// ---------------------------------------------------------

export function formatNumber(value) {
  if (
    value === null ||
    value === undefined ||
    value === "" ||
    !Number.isFinite(Number(value))
  ) {
    return "—";
  }

  return Number(value).toLocaleString(
    "en-LK"
  );
}

// ---------------------------------------------------------
// CALENDAR DATE FORMATTING
// ---------------------------------------------------------

export function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat(
    "en-GB",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }
  ).format(date);
}

// ---------------------------------------------------------
// HOTEL-LOCAL DATE AND TIME
// ---------------------------------------------------------

export function formatDateTime(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat(
    "en-GB",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: HOTEL_TIMEZONE,
    }
  ).format(date);
}

export function getHotelDateLabel(
  date = new Date()
) {
  return new Intl.DateTimeFormat(
    "en-GB",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: HOTEL_TIMEZONE,
    }
  ).format(date);
}

export function getHotelDateKey(
  date = new Date()
) {
  const parts = new Intl.DateTimeFormat(
    "en-GB",
    {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      timeZone: HOTEL_TIMEZONE,
    }
  ).formatToParts(date);

  const values = Object.fromEntries(
    parts.map(
      ({ type, value }) => [type, value]
    )
  );

  return `${values.year}-${values.month}-${values.day}`;
}

// ---------------------------------------------------------
// ADMIN PROFILE UTILITIES
// ---------------------------------------------------------

export function getInitials(name = "") {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(
        (word) => word[0].toUpperCase()
      )
      .join("") || "AD"
  );
}

// ---------------------------------------------------------
// MONGODB RECORD IDENTIFIERS
// ---------------------------------------------------------

export function getRecordId(value) {
  if (!value) return "";

  return typeof value === "object"
    ? value._id || ""
    : String(value);
}