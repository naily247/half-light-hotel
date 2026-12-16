// ---------------------------------------------------------
// OFFER CATALOG FILTERS
// ---------------------------------------------------------

export const OFFER_FILTERS = [
  { value: "day", label: "Day experiences" },
  { value: "couples", label: "Couples" },
  { value: "family", label: "Family" },
  { value: "stay", label: "Accommodation" },
  { value: "seasonal", label: "Seasonal" },
  { value: "wellness", label: "Wellness" },
];

export const OFFER_CATEGORIES = [
  "Day passes",
  "Romantic escapes",
  "Family getaways",
  "Weekend retreats",
  "Seasonal offers",
  "Special packages",
  "Wellness experiences",
];

// ---------------------------------------------------------
// PRICING MODELS
// ---------------------------------------------------------

export const OFFER_PRICING_TYPES = [
  "Enquiry",
  "Fixed Price",
  "Percentage Discount",
  "Fixed Discount",
];

export const OFFER_PRICING_DETAILS = {
  Enquiry: {
    label: "Price on enquiry",
    description:
      "The final price is arranged individually with the guest.",
    amountLabel: "",
  },

  "Fixed Price": {
    label: "Fixed package price",
    description:
      "Advertise a defined package price without applying an automatic room discount.",
    amountLabel: "Package price (LKR)",
  },

  "Percentage Discount": {
    label: "Percentage discount",
    description:
      "Apply a percentage reduction to eligible accommodation pricing when supported.",
    amountLabel: "Discount percentage (%)",
  },

  "Fixed Discount": {
    label: "Fixed monetary discount",
    description:
      "Apply a defined LKR reduction to eligible accommodation pricing when supported.",
    amountLabel: "Discount amount (LKR)",
  },
};

export const OFFER_PRICE_UNITS = [
  "per package",
  "per person",
  "per couple",
  "per family",
  "per night",
  "per stay",
  "per group",
];

export const ACCOMMODATION_DISCOUNT_TYPES = [
  "Percentage Discount",
  "Fixed Discount",
];

// ---------------------------------------------------------
// PUBLICATION AND VALIDITY
// ---------------------------------------------------------

export const OFFER_PUBLICATION_OPTIONS = [
  { value: "true", label: "Published" },
  { value: "false", label: "Unpublished" },
];

export const OFFER_VALIDITY_STATUSES = [
  "Unpublished",
  "Undated",
  "Scheduled",
  "Current",
  "Expired",
  "Invalid validity",
];

export const OFFER_REDEMPTION_MODES = [
  "Enquiry only",
  "Accommodation discount",
  "Commercially disabled",
  "Outside validity period",
];

// ---------------------------------------------------------
// BACKEND VALIDATION LIMITS
// ---------------------------------------------------------

export const OFFER_LIMITS = {
  name: 150,
  category: 100,
  description: 2000,
  priceUnit: 50,
  terms: 3000,

  maximumAmount: 1000000000,
  maximumPercentage: 100,

  minimumNights: 1,
  maximumNights: 14,

  minimumGuests: 1,
  maximumGuests: 100,

  maximumRoomTypes: 50,
  maximumInclusions: 50,
  inclusionLength: 300,

  minimumDisplayOrder: 0,
  maximumDisplayOrder: 10000,
};

// ---------------------------------------------------------
// DEFAULT OFFER FORM
// ---------------------------------------------------------

export const DEFAULT_OFFER_FORM = {
  name: "",
  slug: "",
  category: "",
  description: "",
  filters: [],

  pricingType: "Enquiry",
  priceUnit: "per package",
  price: "",
  discountValue: "",

  validFrom: "",
  validUntil: "",

  eligibleRoomTypes: [],
  minimumNights: "1",
  minimumGuests: "1",
  maximumGuests: "",

  inclusions: "",
  terms: "",

  isPublished: false,
  bookingEnabled: false,
  displayOrder: "0",
};

// ---------------------------------------------------------
// DISPLAY HELPERS
// ---------------------------------------------------------

export function createOfferSlug(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getOfferFilterLabel(value) {
  return OFFER_FILTERS.find(
    (item) => item.value === value
  )?.label || value;
}

export function getOfferRecordId(value) {
  if (!value) return "";

  return typeof value === "object"
    ? value._id || ""
    : String(value);
}

export function getOfferDateKey(
  value,
  inclusiveEnd = false
) {
  if (!value) return "";

  const timestamp = new Date(value).getTime();

  if (!Number.isFinite(timestamp)) {
    return "";
  }

  // validUntil is stored as an exclusive boundary.
  // Subtract one millisecond to recover the last valid day.

  const date = new Date(
    timestamp +
    330 * 60000 -
    (inclusiveEnd ? 1 : 0)
  );

  return date.toISOString().slice(0, 10);
}

// ---------------------------------------------------------
// VALIDITY STATUS
// ---------------------------------------------------------

export function getOfferValidityStatus(offer, now) {
  if (!offer.isPublished) {
    return "Unpublished";
  }

  if (!offer.validFrom || !offer.validUntil) {
    return "Undated";
  }

  const start = new Date(offer.validFrom).getTime();
  const end = new Date(offer.validUntil).getTime();

  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    end <= start
  ) {
    return "Invalid validity";
  }

  if (now < start) {
    return "Scheduled";
  }

  if (now >= end) {
    return "Expired";
  }

  return "Current";
}

// ---------------------------------------------------------
// COMMERCIAL ACTIVATION
// ---------------------------------------------------------

export function isOfferCommerciallyCurrent(offer, now) {
  return Boolean(
    offer.bookingEnabled &&
    getOfferValidityStatus(offer, now) === "Current"
  );
}

export function isAccommodationDiscountCandidate(offer) {
  return Boolean(
    Array.isArray(offer.filters) &&
    offer.filters.includes("stay") &&
    ACCOMMODATION_DISCOUNT_TYPES.includes(
      offer.pricingType
    )
  );
}

// ---------------------------------------------------------
// OFFER PRICING DISPLAY
// ---------------------------------------------------------

export function getOfferPricingLabel(
  offer,
  moneyFormatter
) {
  switch (offer.pricingType) {
    case "Fixed Price":
      return offer.price !== null &&
        offer.price !== undefined
        ? moneyFormatter(offer.price)
        : "Price not configured";

    case "Percentage Discount":
      return Number(offer.discountValue) > 0
        ? `${offer.discountValue}% off`
        : "Discount not configured";

    case "Fixed Discount":
      return Number(offer.discountValue) > 0
        ? `${moneyFormatter(offer.discountValue)} off`
        : "Discount not configured";

    default:
      return "Price on enquiry";
  }
}

export function getOfferInclusions(value) {
  return Array.isArray(value) ? value : [];
}