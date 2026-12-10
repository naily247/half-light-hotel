import mongoose from "mongoose";

// ---------------------------------------------------------
// GENERAL VALUE VALIDATION
// ---------------------------------------------------------

export const isPlainObject = (value) => {
  if (
    value === null ||
    typeof value !== "object" ||
    Array.isArray(value)
  ) {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);

  return (
    prototype === Object.prototype ||
    prototype === null
  );
};

export const isNonEmptyString = (value) => {
  return (
    typeof value === "string" &&
    value.trim().length > 0
  );
};

export const isValidString = (
  value,
  { min = 0, max = 500 } = {}
) => {
  if (typeof value !== "string") {
    return false;
  }

  const length = value.trim().length;

  return length >= min && length <= max;
};

// ---------------------------------------------------------
// STRING NORMALIZATION
// ---------------------------------------------------------

export const normalizeString = (value) => {
  return typeof value === "string"
    ? value.trim()
    : "";
};

export const normalizeEmail = (value) => {
  return normalizeString(value).toLowerCase();
};

// ---------------------------------------------------------
// EMAIL VALIDATION
// ---------------------------------------------------------

export const isValidEmail = (value) => {
  if (typeof value !== "string") {
    return false;
  }

  const email = normalizeEmail(value);

  if (!email || email.length > 254) {
    return false;
  }

  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

// ---------------------------------------------------------
// PHONE NUMBER VALIDATION
// ---------------------------------------------------------

export const normalizePhone = (value) => {
  return normalizeString(value).replace(
    /[\s()-]/g,
    ""
  );
};

export const isValidPhone = (value) => {
  if (typeof value !== "string") {
    return false;
  }

  const phone = value.trim();

  if (!/^\+?[\d\s()-]+$/.test(phone)) {
    return false;
  }

  const normalized = normalizePhone(phone);

  return /^\+?\d{7,15}$/.test(normalized);
};

// ---------------------------------------------------------
// NUMERIC VALIDATION
// ---------------------------------------------------------

export const isValidInteger = (
  value,
  {
    min = Number.MIN_SAFE_INTEGER,
    max = Number.MAX_SAFE_INTEGER,
  } = {}
) => {
  return (
    Number.isSafeInteger(value) &&
    value >= min &&
    value <= max
  );
};

export const parseInteger = (value, options = {}) => {
  let parsedValue = value;

  if (typeof value === "string") {
    const normalized = value.trim();

    if (!/^-?\d+$/.test(normalized)) {
      return null;
    }

    parsedValue = Number(normalized);
  }

  return isValidInteger(parsedValue, options)
    ? parsedValue
    : null;
};

// ---------------------------------------------------------
// MONETARY VALIDATION
// ---------------------------------------------------------

export const isValidAmount = (
  value,
  { min = 0, max = 1000000000 } = {}
) => {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    value < min ||
    value > max
  ) {
    return false;
  }

  const scaled = value * 100;
  const rounded = Math.round(scaled);

  const tolerance =
    Number.EPSILON * Math.max(1, Math.abs(scaled)) * 4;

  return (
    Number.isSafeInteger(rounded) &&
    Math.abs(scaled - rounded) <= tolerance
  );
};

// ---------------------------------------------------------
// BOOLEAN VALIDATION
// ---------------------------------------------------------

export const isValidBoolean = (value) => {
  return typeof value === "boolean";
};

// ---------------------------------------------------------
// MONGODB IDENTIFIER VALIDATION
// ---------------------------------------------------------

export const isValidObjectId = (value) => {
  return mongoose.isObjectIdOrHexString(value);
};

// ---------------------------------------------------------
// ENUMERATION VALIDATION
// ---------------------------------------------------------

export const isAllowedValue = (
  value,
  allowedValues
) => {
  return (
    Array.isArray(allowedValues) &&
    allowedValues.includes(value)
  );
};

// ---------------------------------------------------------
// SAFE SEARCH EXPRESSIONS
// ---------------------------------------------------------

export const escapeRegex = (value) => {
  return normalizeString(value).replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );
};

// ---------------------------------------------------------
// FIELD ALLOWLISTING
// ---------------------------------------------------------

export const pickAllowedFields = (
  source,
  allowedFields
) => {
  const result = {};

  if (
    !isPlainObject(source) ||
    !Array.isArray(allowedFields)
  ) {
    return result;
  }

  for (const field of allowedFields) {
    if (
      typeof field !== "string" ||
      ["__proto__", "constructor", "prototype"].includes(field)
    ) {
      continue;
    }

    if (Object.hasOwn(source, field)) {
      result[field] = source[field];
    }
  }

  return result;
};