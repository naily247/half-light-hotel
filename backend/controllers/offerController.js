import Offer, {
  OFFER_FILTERS,
  OFFER_PRICING_TYPES,
} from "../models/Offer.js";

import RoomType from "../models/RoomType.js";

import {
  isAccommodationOfferActive,
  supportsAccommodationRedemption,
} from "../services/offerPricingService.js";

import ApiError from "../utils/ApiError.js";

import {
  isValidAmount,
  escapeRegex,
} from "../utils/validation.js";

import {
  parseCalendarDate,
  addCalendarDays,
} from "../utils/hotelDateTime.js";

import {
  getPagination,
  paginateModel,
} from "../utils/pagination.js";

import {
  readBody,
  requireId,
  readString,
  readSlug,
  readEnum,
  readInteger,
  readBoolean,
  readBooleanQuery,
} from "../utils/serviceValidation.js";

const FIELDS = [
  "name",
  "slug",
  "category",
  "description",
  "filters",
  "priceUnit",
  "pricingType",
  "price",
  "discountValue",
  "validFrom",
  "validUntil",
  "eligibleRoomTypes",
  "minimumNights",
  "minimumGuests",
  "maximumGuests",
  "inclusions",
  "terms",
  "isPublished",
  "bookingEnabled",
  "displayOrder",
];
function presentOffer(offer) {
  const data =
    typeof offer.toObject === "function"
      ? offer.toObject()
      : { ...offer };

  const now = new Date();

  const commerciallyEligible = Boolean(
    data.bookingEnabled &&
    data.isPublished &&
    data.validFrom &&
    data.validUntil &&
    new Date(data.validFrom) <= now &&
    new Date(data.validUntil) > now
  );

  const accommodationRedemptionAvailable =
    isAccommodationOfferActive(data, now);

  return {
    ...data,

    commerciallyEligible,

    supportsAccommodationRedemption:
      supportsAccommodationRedemption(data),

    accommodationRedemptionAvailable,

    // Supported offers can be redeemed when creating
    // an accommodation reservation request.
    bookingEnabled:
      accommodationRedemptionAvailable,

    // Actual online payment is not connected yet.
    onlinePaymentEnabled: false,
  };
}

async function validateOffer(
  body,
  partial = false
) {
  const data = readBody(body, FIELDS);

  if (!partial) {
    for (const key of [
      "name",
      "slug",
      "category",
      "description",
    ]) {
      if (!Object.hasOwn(data, key)) {
        throw ApiError.badRequest(
          `${key} is required`
        );
      }
    }
  }

  const lengths = {
    name: 150,
    category: 100,
    description: 2000,
    priceUnit: 50,
    terms: 3000,
  };

  for (const [key, max] of Object.entries(
    lengths
  )) {
    if (Object.hasOwn(data, key)) {
      data[key] = readString(
        data[key],
        key,
        key === "terms" ? 0 : 1,
        max
      );
    }
  }

  if (Object.hasOwn(data, "slug")) {
    data.slug = readSlug(data.slug);
  }

  if (
    Object.hasOwn(data, "pricingType")
  ) {
    readEnum(
      data.pricingType,
      OFFER_PRICING_TYPES,
      "pricing type"
    );
  }

  for (const key of [
    "price",
    "discountValue",
  ]) {
    if (
      Object.hasOwn(data, key) &&
      data[key] !== null &&
      !isValidAmount(data[key])
    ) {
      throw ApiError.badRequest(
        `Invalid ${key}`
      );
    }
  }

  for (const key of [
    "validFrom",
    "validUntil",
  ]) {
    if (
      !Object.hasOwn(data, key) ||
      data[key] === null
    ) {
      continue;
    }

    const date = parseCalendarDate(
      data[key]
    );

    if (!date) {
      throw ApiError.badRequest(
        `Invalid ${key}`
      );
    }

    const boundary =
      key === "validUntil"
        ? addCalendarDays(date, 1)
        : date;

    data[key] = new Date(
      boundary.getTime() -
      330 * 60000
    );
  }

  if (Object.hasOwn(data, "filters")) {
    if (
      !Array.isArray(data.filters) ||
      !data.filters.every(
        (value) =>
          OFFER_FILTERS.includes(value)
      )
    ) {
      throw ApiError.badRequest(
        "Invalid offer filters"
      );
    }

    data.filters = [
      ...new Set(data.filters),
    ];
  }

  if (
    Object.hasOwn(
      data,
      "eligibleRoomTypes"
    )
  ) {
    if (
      !Array.isArray(
        data.eligibleRoomTypes
      ) ||
      data.eligibleRoomTypes.length > 50
    ) {
      throw ApiError.badRequest(
        "Invalid eligible room types"
      );
    }

    data.eligibleRoomTypes = [
      ...new Set(
        data.eligibleRoomTypes.map(
          (id) =>
            requireId(
              id,
              "room type ID"
            )
        )
      ),
    ];

    const count =
      await RoomType.countDocuments({
        _id: {
          $in: data.eligibleRoomTypes,
        },
      });

    if (
      count !== data.eligibleRoomTypes.length
    ) {
      throw ApiError.badRequest(
        "One or more room types do not exist"
      );
    }
  }

  for (const [key, min, max] of [
    ["minimumNights", 1, 14],
    ["minimumGuests", 1, 100],
    ["maximumGuests", 1, 100],
    ["displayOrder", 0, 10000],
  ]) {
    if (Object.hasOwn(data, key)) {
      if (
        key === "maximumGuests" &&
        data[key] === null
      ) {
        continue;
      }

      data[key] = readInteger(
        data[key],
        key,
        min,
        max
      );
    }
  }

  if (Object.hasOwn(data, "inclusions")) {
    if (
      !Array.isArray(data.inclusions) ||
      data.inclusions.length > 50
    ) {
      throw ApiError.badRequest(
        "Invalid offer inclusions"
      );
    }

    data.inclusions = [
      ...new Set(
        data.inclusions.map(
          (item) =>
            readString(
              item,
              "inclusion",
              1,
              300
            )
        )
      ),
    ];
  }

  for (const key of [
    "isPublished",
    "bookingEnabled",
  ]) {
    if (Object.hasOwn(data, key)) {
      readBoolean(data[key], key);
    }
  }

  return data;
}

export const getPublicOffers =
  async (req, res) => {
    const filter = {
      isPublished: true,
    };

    if (
      req.query.filter !== undefined &&
      req.query.filter !== "all"
    ) {
      filter.filters = readEnum(
        req.query.filter,
        OFFER_FILTERS,
        "offer filter"
      );
    }

    const offers = await Offer.find(
      filter
    ).sort({
      displayOrder: 1,
      name: 1,
    });

    res.json({
      success: true,
      count: offers.length,
      data: offers.map(presentOffer),
    });
  };

export const getPublicOfferBySlug =
  async (req, res) => {
    const offer = await Offer.findOne({
      slug: readSlug(req.params.slug),
      isPublished: true,
    });

    if (!offer) {
      throw ApiError.notFound(
        "Offer not found"
      );
    }

    res.json({
      success: true,
      data: presentOffer(offer),
    });
  };

export const getAdminOffers =
  async (req, res) => {
    const filter = {};

    if (
      req.query.published !== undefined
    ) {
      filter.isPublished =
        readBooleanQuery(
          req.query.published,
          "published status"
        );
    }

    if (req.query.search !== undefined) {
      const regex = new RegExp(
        escapeRegex(
          readString(
            req.query.search,
            "search",
            1,
            100
          )
        ),
        "i"
      );

      filter.$or = [
        { name: regex },
        { category: regex },
      ];
    }

    const result = await paginateModel({
      model: Offer,
      filter,

      sort: {
        displayOrder: 1,
        _id: 1,
      },

      pagination:
        getPagination(req.query),
    });

    res.json({
      success: true,
      count: result.data.length,
      ...result,
    });
  };

export const createOffer =
  async (req, res) => {
    const input =
      await validateOffer(req.body);

    const data = await Offer.create(
      input
    );

    res.status(201).json({
      success: true,
      message: "Offer created",
      data,
    });
  };

export const updateOffer =
  async (req, res) => {
    requireId(req.params.id);

    const input =
      await validateOffer(
        req.body,
        true
      );

    if (!Object.keys(input).length) {
      throw ApiError.badRequest(
        "No offer changes supplied"
      );
    }

    const offer = await Offer.findById(
      req.params.id
    );

    if (!offer) {
      throw ApiError.notFound(
        "Offer not found"
      );
    }

    Object.assign(
      offer,
      input
    );

    if (!offer.isPublished) {
      offer.bookingEnabled = false;
    }

    await offer.save();

    res.json({
      success: true,
      message: "Offer updated",
      data: offer,
    });
  };

export const deactivateOffer =
  (req, res) => {
    req.body = {
      isPublished: false,
      bookingEnabled: false,
    };

    return updateOffer(
      req,
      res
    );
  };