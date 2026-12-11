import ApiError from "./ApiError.js";

import {
  isValidAmount,
} from "./validation.js";

// All financial calculations use integer cents.
// This is an application limit, not a commercial policy.
export const MAX_MONEY_MINOR = 10_000_000_000_000;

export const isMinorAmount = (value) =>
  Number.isSafeInteger(value) &&
  value >= 0 &&
  value <= MAX_MONEY_MINOR;

export function assertMinor(value, label = "amount") {
  if (!isMinorAmount(value)) {
    throw ApiError.badRequest(
      `Invalid ${label}`
    );
  }

  return value;
}

export function toMinor(value, label = "amount") {
  if (
    !isValidAmount(value, {
      min: 0,
      max: MAX_MONEY_MINOR / 100,
    })
  ) {
    throw ApiError.badRequest(
      `Invalid ${label}; provide a non-negative number with at most two decimal places`
    );
  }

  return assertMinor(
    Math.round(value * 100),
    label
  );
}

export function fromMinor(value) {
  return value / 100;
}

export function multiplyMinor(unitMinor, quantity) {
  assertMinor(unitMinor);

  if (
    !Number.isSafeInteger(quantity) ||
    quantity < 1
  ) {
    throw ApiError.badRequest(
      "Quantity must be a positive integer"
    );
  }

  return assertMinor(
    unitMinor * quantity,
    "line item amount"
  );
}

export function sumMinor(values) {
  return values.reduce(
    (total, value) =>
      assertMinor(
        total + assertMinor(value),
        "total amount"
      ),
    0
  );
}

export function percentageMinor(amountMinor, percentage) {
  assertMinor(amountMinor);

  if (
    !isValidAmount(percentage, {
      min: 0,
      max: 100,
    })
  ) {
    throw ApiError.badRequest(
      "Invalid discount percentage"
    );
  }

  const basisPoints = Math.round(
    percentage * 100
  );

  // BigInt prevents intermediate multiplication
  // from exceeding JavaScript's safe integer range.
  const rounded =
    (
      BigInt(amountMinor) *
      BigInt(basisPoints) +
      5000n
    ) / 10000n;

  return assertMinor(Number(rounded));
}