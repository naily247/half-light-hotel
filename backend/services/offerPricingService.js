import Offer from "../models/Offer.js";

import ApiError from "../utils/ApiError.js";

import {
  readSlug,
} from "../utils/serviceValidation.js";

import {
  toMinor,
  multiplyMinor,
  percentageMinor,
  fromMinor,
} from "../utils/money.js";

const SUPPORTED_DISCOUNTS = [
  "Percentage Discount",
  "Fixed Discount",
];

const HOTEL_OFFSET_MS =
  330 * 60 * 1000;

export function supportsAccommodationRedemption(offer) {
  return (
    SUPPORTED_DISCOUNTS.includes(
      offer.pricingType
    ) &&
    offer.filters?.includes("stay")
  );
}

export function isAccommodationOfferActive(
  offer,
  now = new Date()
) {
  return Boolean(
    offer.isPublished &&
    offer.bookingEnabled &&
    offer.validFrom &&
    offer.validUntil &&
    offer.terms &&
    new Date(offer.validFrom) <= now &&
    new Date(offer.validUntil) > now &&
    supportsAccommodationRedemption(offer)
  );
}

export async function calculateAccommodationPrice({
  roomType,
  input,
  session,
}) {
  const nightlyMinor = toMinor(
    roomType.pricePerNight,
    "nightly room rate"
  );

  const subtotalMinor = multiplyMinor(
    nightlyMinor,
    input.totalNights
  );

  if (!input.offerSlug) {
    return {
      pricePerNight: fromMinor(nightlyMinor),
      totalAmount: fromMinor(subtotalMinor),
      offerSnapshot: null,
    };
  }

  if (!session?.inTransaction()) {
    throw new Error(
      "Offer redemption requires an active booking transaction"
    );
  }

  const slug = readSlug(
    input.offerSlug
  );

  // Serialize redemption with concurrent offer changes.
  const offer = await Offer.findOneAndUpdate(
    {
      slug,
      isPublished: true,
      bookingEnabled: true,
    },
    {
      $inc: {
        __v: 1,
      },
    },
    {
      returnDocument: "after",
      session,
    }
  );

  const now = new Date();

  if (
    !offer ||
    !isAccommodationOfferActive(offer, now)
  ) {
    throw ApiError.conflict(
      "This offer is not available for accommodation reservations"
    );
  }

  // Calendar dates in Booking are stored at UTC midnight.
  // Convert to hotel-local midnight for comparison with
  // Offer validity timestamps.
  const arrival = new Date(
    input.checkIn.getTime() -
    HOTEL_OFFSET_MS
  );

  const departure = new Date(
    input.checkOut.getTime() -
    HOTEL_OFFSET_MS
  );

  if (
    arrival < offer.validFrom ||
    departure > offer.validUntil
  ) {
    throw ApiError.conflict(
      "The selected stay is outside the offer validity period"
    );
  }

  if (
    offer.eligibleRoomTypes.length > 0 &&
    !offer.eligibleRoomTypes.some(
      (id) =>
        String(id) === String(roomType._id)
    )
  ) {
    throw ApiError.conflict(
      "This room category is not eligible for the selected offer"
    );
  }

  if (
    input.totalNights < offer.minimumNights
  ) {
    throw ApiError.conflict(
      `This offer requires at least ${offer.minimumNights} nights`
    );
  }

  const guests =
    input.adults + input.children;

  if (
    guests < offer.minimumGuests ||
    (
      offer.maximumGuests !== null &&
      offer.maximumGuests !== undefined &&
      guests > offer.maximumGuests
    )
  ) {
    throw ApiError.conflict(
      "The guest count does not meet the offer requirements"
    );
  }

  let discountMinor;

  if (
    offer.pricingType === "Percentage Discount"
  ) {
    discountMinor = percentageMinor(
      subtotalMinor,
      offer.discountValue
    );
  } else {
    discountMinor = toMinor(
      offer.discountValue,
      "fixed discount"
    );
  }

  if (
    offer.discountValue <= 0 ||
    discountMinor <= 0 ||
    discountMinor > subtotalMinor
  ) {
    throw ApiError.conflict(
      "This discount cannot be applied to the selected reservation"
    );
  }

  return {
    pricePerNight: fromMinor(nightlyMinor),

    totalAmount: fromMinor(
      subtotalMinor - discountMinor
    ),

    offerSnapshot: {
      offer: offer._id,
      name: offer.name,
      slug: offer.slug,
      pricingType: offer.pricingType,
      discountValue: offer.discountValue,
      originalSubtotalMinor: subtotalMinor,
      discountMinor,
      terms: offer.terms,
      validFrom: offer.validFrom,
      validUntil: offer.validUntil,
      appliedAt: now,
    },
  };
}