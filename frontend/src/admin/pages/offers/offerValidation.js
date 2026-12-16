import {
  OFFER_FILTERS,
  OFFER_PRICING_TYPES,
  OFFER_LIMITS,
  DEFAULT_OFFER_FORM,
  getOfferDateKey,
  getOfferRecordId,
  isAccommodationDiscountCandidate,
} from "./offerConstants.js";

// ---------------------------------------------------------
// VALUE NORMALIZATION
// ---------------------------------------------------------

function readString(value) {
  return String(value ?? "").trim();
}

export function readOfferLines(value) {
  return [
    ...new Set(
      String(value || "")
        .split(/\r?\n/)
        .map((item) => item.trim())
        .filter(Boolean)
    ),
  ];
}

function readUniqueValues(values) {
  return Array.isArray(values)
    ? [...new Set(values.filter(Boolean))]
    : [];
}

function readNullableInteger(value) {
  const text = readString(value);

  if (!text) return null;
  if (!/^\d+$/.test(text)) return NaN;

  const number = Number(text);

  return Number.isSafeInteger(number)
    ? number
    : NaN;
}

function readNullableAmount(value) {
  const text = readString(value);

  if (!text) return null;

  if (!/^\d+(?:\.\d{1,2})?$/.test(text)) {
    return NaN;
  }

  const number = Number(text);

  return Number.isFinite(number)
    ? number
    : NaN;
}

function isIntegerInRange(value, minimum, maximum) {
  return (
    Number.isSafeInteger(value) &&
    value >= minimum &&
    value <= maximum
  );
}

function isValidAmount(value, minimum = 0) {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= minimum &&
    value <= OFFER_LIMITS.maximumAmount
  );
}

export function isOfferCalendarDate(value) {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);

  if (!Number.isFinite(date.getTime())) {
    return false;
  }

  return date.toISOString().slice(0, 10) === value;
}

function isObjectId(value) {
  return /^[a-f0-9]{24}$/i.test(value);
}

function failure(tab, message) {
  return {
    tab,
    message,
  };
}

// ---------------------------------------------------------
// INITIALIZE OFFER EDITOR
// ---------------------------------------------------------

export function getInitialOfferForm(offer = null) {
  if (!offer) {
    return {
      ...DEFAULT_OFFER_FORM,
      filters: [],
      eligibleRoomTypes: [],
    };
  }

  return {
    name: offer.name || "",
    slug: offer.slug || "",
    category: offer.category || "",
    description: offer.description || "",

    filters: Array.isArray(offer.filters)
      ? [...offer.filters]
      : [],

    pricingType: offer.pricingType || "Enquiry",
    priceUnit: offer.priceUnit || "per package",

    price:
      offer.price === null ||
      offer.price === undefined
        ? ""
        : String(offer.price),

    discountValue:
      offer.discountValue === null ||
      offer.discountValue === undefined
        ? ""
        : String(offer.discountValue),

    validFrom: getOfferDateKey(
      offer.validFrom
    ),

    validUntil: getOfferDateKey(
      offer.validUntil,
      true
    ),

    eligibleRoomTypes: Array.isArray(
      offer.eligibleRoomTypes
    )
      ? offer.eligibleRoomTypes
          .map(getOfferRecordId)
          .filter(Boolean)
      : [],

    minimumNights: String(
      offer.minimumNights ?? 1
    ),

    minimumGuests: String(
      offer.minimumGuests ?? 1
    ),

    maximumGuests:
      offer.maximumGuests === null ||
      offer.maximumGuests === undefined
        ? ""
        : String(offer.maximumGuests),

    inclusions: Array.isArray(offer.inclusions)
      ? offer.inclusions.join("\n")
      : "",

    terms: offer.terms || "",

    isPublished: Boolean(offer.isPublished),
    bookingEnabled: Boolean(offer.bookingEnabled),

    displayOrder: String(
      offer.displayOrder ?? 0
    ),
  };
}

// ---------------------------------------------------------
// BUILD BACKEND PAYLOAD
// ---------------------------------------------------------

export function buildOfferPayload(form) {
  const pricingType = form.pricingType;

  const isFixedPrice =
    pricingType === "Fixed Price";

  const isDiscount =
    pricingType === "Percentage Discount" ||
    pricingType === "Fixed Discount";

  return {
    name: readString(form.name),
    slug: readString(form.slug).toLowerCase(),
    category: readString(form.category),
    description: readString(form.description),

    filters: readUniqueValues(form.filters),

    priceUnit: readString(form.priceUnit),
    pricingType,

    price: isFixedPrice
      ? readNullableAmount(form.price)
      : null,

    discountValue: isDiscount
      ? readNullableAmount(form.discountValue)
      : null,

    validFrom: form.validFrom || null,
    validUntil: form.validUntil || null,

    eligibleRoomTypes: readUniqueValues(
      form.eligibleRoomTypes
    ),

    minimumNights: readNullableInteger(
      form.minimumNights
    ),

    minimumGuests: readNullableInteger(
      form.minimumGuests
    ),

    maximumGuests: readNullableInteger(
      form.maximumGuests
    ),

    inclusions: readOfferLines(
      form.inclusions
    ),

    terms: readString(form.terms),

    isPublished: Boolean(form.isPublished),

    bookingEnabled: Boolean(
      form.isPublished &&
      form.bookingEnabled
    ),

    displayOrder: readNullableInteger(
      form.displayOrder
    ),
  };
}

// ---------------------------------------------------------
// OFFER VALIDATION
// ---------------------------------------------------------

export function validateOfferForm(form) {
  const data = buildOfferPayload(form);

  // GENERAL INFORMATION

  if (
    !data.name ||
    data.name.length > OFFER_LIMITS.name
  ) {
    return failure(
      "general",
      "Enter an offer name of up to 150 characters."
    );
  }

  if (
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.slug)
  ) {
    return failure(
      "general",
      "Enter a valid lowercase offer slug using letters, numbers and hyphens."
    );
  }

  if (
    !data.category ||
    data.category.length > OFFER_LIMITS.category
  ) {
    return failure(
      "general",
      "Enter a valid offer category of up to 100 characters."
    );
  }

  if (
    !data.description ||
    data.description.length > OFFER_LIMITS.description
  ) {
    return failure(
      "general",
      "Enter an offer description of up to 2000 characters."
    );
  }

  const allowedFilters = OFFER_FILTERS.map(
    (item) => item.value
  );

  if (
    !data.filters.every(
      (value) => allowedFilters.includes(value)
    )
  ) {
    return failure(
      "general",
      "One or more catalog filters are invalid."
    );
  }

  // PRICING CONFIGURATION

  if (
    !OFFER_PRICING_TYPES.includes(
      data.pricingType
    )
  ) {
    return failure(
      "pricing",
      "Select a valid pricing model."
    );
  }

  if (
    !data.priceUnit ||
    data.priceUnit.length > OFFER_LIMITS.priceUnit
  ) {
    return failure(
      "pricing",
      "Enter a pricing unit of up to 50 characters."
    );
  }

  if (
    data.pricingType === "Fixed Price" &&
    !isValidAmount(data.price)
  ) {
    return failure(
      "pricing",
      "Enter a valid fixed package price with no more than two decimal places."
    );
  }

  if (
    data.pricingType === "Percentage Discount" &&
    (
      !isValidAmount(data.discountValue, 0.01) ||
      data.discountValue > OFFER_LIMITS.maximumPercentage
    )
  ) {
    return failure(
      "pricing",
      "Percentage discount must be greater than 0 and no more than 100."
    );
  }

  if (
    data.pricingType === "Fixed Discount" &&
    !isValidAmount(data.discountValue, 0.01)
  ) {
    return failure(
      "pricing",
      "Enter a positive fixed discount amount."
    );
  }

  // VALIDITY DATES

  if (
    data.validFrom &&
    !isOfferCalendarDate(data.validFrom)
  ) {
    return failure(
      "pricing",
      "Enter a valid offer start date."
    );
  }

  if (
    data.validUntil &&
    !isOfferCalendarDate(data.validUntil)
  ) {
    return failure(
      "pricing",
      "Enter a valid offer end date."
    );
  }

  if (
    data.validFrom &&
    data.validUntil &&
    data.validUntil < data.validFrom
  ) {
    return failure(
      "pricing",
      "Offer end date cannot be earlier than its start date."
    );
  }

  // ROOM ELIGIBILITY

  if (
    data.eligibleRoomTypes.length >
      OFFER_LIMITS.maximumRoomTypes ||
    !data.eligibleRoomTypes.every(isObjectId)
  ) {
    return failure(
      "pricing",
      "One or more selected room categories are invalid."
    );
  }

  if (
    !isIntegerInRange(
      data.minimumNights,
      OFFER_LIMITS.minimumNights,
      OFFER_LIMITS.maximumNights
    )
  ) {
    return failure(
      "pricing",
      "Minimum stay must be between 1 and 14 nights."
    );
  }

  if (
    !isIntegerInRange(
      data.minimumGuests,
      OFFER_LIMITS.minimumGuests,
      OFFER_LIMITS.maximumGuests
    )
  ) {
    return failure(
      "pricing",
      "Minimum guests must be between 1 and 100."
    );
  }

  if (
    data.maximumGuests !== null &&
    !isIntegerInRange(
      data.maximumGuests,
      data.minimumGuests,
      OFFER_LIMITS.maximumGuests
    )
  ) {
    return failure(
      "pricing",
      "Maximum guests must be at least the minimum guest count and no more than 100."
    );
  }

  // INCLUSIONS AND TERMS

  if (
    data.inclusions.length >
      OFFER_LIMITS.maximumInclusions ||
    data.inclusions.some(
      (item) =>
        item.length > OFFER_LIMITS.inclusionLength
    )
  ) {
    return failure(
      "publishing",
      "Include no more than 50 package inclusions, each containing at most 300 characters."
    );
  }

  if (
    data.terms.length > OFFER_LIMITS.terms
  ) {
    return failure(
      "publishing",
      "Terms and conditions must not exceed 3000 characters."
    );
  }

  if (
    !isIntegerInRange(
      data.displayOrder,
      OFFER_LIMITS.minimumDisplayOrder,
      OFFER_LIMITS.maximumDisplayOrder
    )
  ) {
    return failure(
      "publishing",
      "Display order must be a whole number between 0 and 10000."
    );
  }

  // COMMERCIAL ACTIVATION

  if (form.bookingEnabled) {
    if (!data.isPublished) {
      return failure(
        "publishing",
        "Publish the offer before enabling accommodation redemption."
      );
    }

    if (
      !isAccommodationDiscountCandidate(data)
    ) {
      return failure(
        "publishing",
        "Automated accommodation redemption requires the Accommodation filter and a supported discount pricing model."
      );
    }

    if (!data.validFrom || !data.validUntil) {
      return failure(
        "pricing",
        "Both validity dates are required before enabling accommodation redemption."
      );
    }

    if (!data.terms) {
      return failure(
        "publishing",
        "Terms and conditions are required before enabling accommodation redemption."
      );
    }
  }

  return null;
}

// ---------------------------------------------------------
// PARTIAL UPDATE PAYLOAD
// ---------------------------------------------------------

export function getOfferChanges(initialForm, currentForm) {
  const initial = buildOfferPayload(initialForm);
  const current = buildOfferPayload(currentForm);

  const changes = Object.fromEntries(
    Object.entries(current).filter(
      ([key, value]) =>
        JSON.stringify(value) !==
        JSON.stringify(initial[key])
    )
  );

  // Explicitly clear obsolete amounts when the
  // pricing model changes.

  if (
    initial.pricingType !== current.pricingType
  ) {
    changes.price = current.price;
    changes.discountValue = current.discountValue;
  }

  // Unpublishing must also disable redemption.

  if (
    initial.isPublished &&
    !current.isPublished
  ) {
    changes.bookingEnabled = false;
  }

  return changes;
}

export function hasOfferChanges(
  initialForm,
  currentForm
) {
  return Object.keys(
    getOfferChanges(initialForm, currentForm)
  ).length > 0;
}