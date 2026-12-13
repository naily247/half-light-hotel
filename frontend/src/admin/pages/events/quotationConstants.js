// ---------------------------------------------------------
// QUOTATION STATUSES
// ---------------------------------------------------------

export const QUOTATION_STATUSES = [
  "Draft",
  "Issued",
  "Accepted",
  "Rejected",
  "Superseded",
  "Cancelled",
];

export const QUOTATION_TRANSITIONS = {
  Draft: ["Issued", "Cancelled"],

  Issued: ["Accepted", "Rejected", "Cancelled"],

  Accepted: [],
  Rejected: [],
  Superseded: [],
  Cancelled: [],
};

// ---------------------------------------------------------
// QUOTATION ACTIONS
// ---------------------------------------------------------

export const QUOTATION_ACTIONS = {
  Issued: {
    label: "Issue quotation",

    description:
      "Mark this draft as issued to the guest.",
  },

  Accepted: {
    label: "Record guest acceptance",

    description:
      "Confirm that the guest has accepted the quoted pricing and terms.",
  },

  Rejected: {
    label: "Record rejection",

    description:
      "Record that the guest has declined this quotation.",
  },

  Cancelled: {
    label: "Cancel quotation",

    description:
      "Withdraw this quotation from further consideration.",
  },
};

// ---------------------------------------------------------
// QUOTATION LIMITS
// ---------------------------------------------------------

export const QUOTATION_LIMITS = {
  maxItems: 100,

  maxDescriptionLength: 200,

  maxQuantity: 100000,

  maxAmountMinor: 100000000000,

  maxTermsLength: 3000,

  validityMonths: 12,
};

// ---------------------------------------------------------
// SUGGESTED CHARGE DESCRIPTIONS
// ---------------------------------------------------------

export const QUOTATION_ITEM_SUGGESTIONS = [
  "Event space rental",
  "Food and beverage package",
  "Welcome refreshments",
  "Wedding ceremony arrangements",
  "Decorations and floral arrangements",
  "Stage and lighting",
  "Audio and visual equipment",
  "Furniture and seating",
  "Entertainment arrangements",
  "Event coordination",
  "Additional staffing",
  "Photography arrangements",
  "Other event services",
];

// ---------------------------------------------------------
// MONEY VALIDATION
// ---------------------------------------------------------

export function parseQuotationMoney(value) {
  const text = String(value).trim();

  if (!/^\d+(?:\.\d{1,2})?$/.test(text)) {
    return null;
  }

  const [whole, fraction = ""] =
    text.split(".");

  const minor =
    Number(whole) * 100 +
    Number(fraction.padEnd(2, "0"));

  if (
    !Number.isSafeInteger(minor) ||
    minor < 0 ||
    minor > QUOTATION_LIMITS.maxAmountMinor
  ) {
    return null;
  }

  return minor;
}

// ---------------------------------------------------------
// ITEM CALCULATION
// ---------------------------------------------------------

export function calculateItemMinor(item) {
  const quantityText =
    String(item.quantity).trim();

  if (!/^\d+$/.test(quantityText)) {
    return null;
  }

  const quantity =
    Number(quantityText);

  const unitMinor =
    parseQuotationMoney(item.unitPrice);

  if (
    !Number.isSafeInteger(quantity) ||
    quantity < 1 ||
    quantity > QUOTATION_LIMITS.maxQuantity ||
    unitMinor === null
  ) {
    return null;
  }

  const amount =
    quantity * unitMinor;

  if (
    !Number.isSafeInteger(amount) ||
    amount > QUOTATION_LIMITS.maxAmountMinor
  ) {
    return null;
  }

  return amount;
}

// ---------------------------------------------------------
// QUOTATION TOTALS
// ---------------------------------------------------------

export function calculateQuotationTotals(
  items,
  discount
) {
  let subtotalMinor = 0;

  for (const item of items) {
    const amount =
      calculateItemMinor(item);

    if (amount === null) {
      return {
        valid: false,

        error: "Enter valid quantities and unit prices.",
      };
    }

    subtotalMinor += amount;

    if (
      !Number.isSafeInteger(subtotalMinor) ||
      subtotalMinor >
        QUOTATION_LIMITS.maxAmountMinor
    ) {
      return {
        valid: false,

        error: "The quotation subtotal exceeds the supported limit.",
      };
    }
  }

  const discountMinor =
    parseQuotationMoney(discount);

  if (discountMinor === null) {
    return {
      valid: false,

      error: "Enter a valid discount amount.",
    };
  }

  if (discountMinor > subtotalMinor) {
    return {
      valid: false,

      error: "Discount cannot exceed the subtotal.",
    };
  }

  return {
    valid: true,

    subtotalMinor,

    discountMinor,

    totalMinor:
      subtotalMinor - discountMinor,
  };
}

// ---------------------------------------------------------
// CALENDAR DATE UTILITIES
// ---------------------------------------------------------

export function addQuotationMonths(
  dateKey,
  months
) {
  const date = new Date(
    `${dateKey}T00:00:00.000Z`
  );

  const originalDay =
    date.getUTCDate();

  date.setUTCDate(1);

  date.setUTCMonth(
    date.getUTCMonth() + months
  );

  const finalDay = new Date(
    Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth() + 1,
      0
    )
  ).getUTCDate();

  date.setUTCDate(
    Math.min(originalDay, finalDay)
  );

  return date.toISOString().slice(0, 10);
}

export function isQuotationDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(
    `${value}T00:00:00.000Z`
  );

  return (
    Number.isFinite(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

// ---------------------------------------------------------
// BACKEND VALIDITY DATE CONVERSION
// ---------------------------------------------------------

export function getQuotationValidityDate(value) {
  if (!value) return "";

  const timestamp =
    new Date(value).getTime();

  if (!Number.isFinite(timestamp)) {
    return "";
  }

  // Backend stores midnight of the following
  // hotel-local day as an exclusive expiry.
  //
  // Subtract one millisecond to recover the
  // final valid calendar date in Sri Lanka.

  return new Date(
    timestamp + 330 * 60000 - 1
  ).toISOString().slice(0, 10);
}