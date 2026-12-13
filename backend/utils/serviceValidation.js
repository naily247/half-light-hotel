import ApiError from "./ApiError.js";

import {
  isPlainObject,
  isValidString,
  isValidObjectId,
  parseInteger,
  isValidBoolean,
  isValidEmail,
  isValidPhone,
  normalizeEmail,
  normalizePhone,
} from "./validation.js";

export const readBody = (body, allowed) => {
  if (!isPlainObject(body)) {
    throw ApiError.badRequest(
      "Request body must be a JSON object"
    );
  }

  const unexpected = Object.keys(body).filter(
    (key) => !allowed.includes(key)
  );

  if (unexpected.length) {
    throw ApiError.badRequest(
      `Unexpected fields: ${unexpected.join(", ")}`
    );
  }

  return Object.fromEntries(
    allowed
      .filter((key) => Object.hasOwn(body, key))
      .map((key) => [key, body[key]])
  );
};

export const requireId = (value, label = "ID") => {
  if (
    typeof value !== "string" ||
    !isValidObjectId(value)
  ) {
    throw ApiError.badRequest(`Invalid ${label}`);
  }

  return value;
};

export const readString = (
  value,
  label,
  min = 0,
  max = 500
) => {
  if (!isValidString(value, { min, max })) {
    throw ApiError.badRequest(`Invalid ${label}`);
  }

  return value.trim();
};

export const readInteger = (
  value,
  label,
  min,
  max
) => {
  const number = parseInteger(value, {
    min,
    max,
  });

  if (number === null) {
    throw ApiError.badRequest(`Invalid ${label}`);
  }

  return number;
};

export const readBoolean = (value, label) => {
  if (!isValidBoolean(value)) {
    throw ApiError.badRequest(`Invalid ${label}`);
  }

  return value;
};

export const readBooleanQuery = (
  value,
  label
) => {
  if (!["true", "false"].includes(value)) {
    throw ApiError.badRequest(`Invalid ${label}`);
  }

  return value === "true";
};

export const readEnum = (
  value,
  allowed,
  label
) => {
  if (!allowed.includes(value)) {
    throw ApiError.badRequest(`Invalid ${label}`);
  }

  return value;
};

export const readSlug = (value) => {
  const slug = readString(
    value,
    "slug",
    1,
    100
  ).toLowerCase();

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw ApiError.badRequest("Invalid slug");
  }

  return slug;
};

export const readContact = (data) => {
  const guestName = readString(
    data.guestName,
    "guest name",
    1,
    100
  );

  if (!isValidEmail(data.email)) {
    throw ApiError.badRequest(
      "A valid email address is required"
    );
  }

  if (!isValidPhone(data.phone)) {
    throw ApiError.badRequest(
      "A valid phone number is required"
    );
  }

  return {
    guestName,
    email: normalizeEmail(data.email),
    phone: normalizePhone(data.phone),
  };
};