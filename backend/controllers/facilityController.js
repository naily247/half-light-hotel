import Facility, {
  FACILITY_CATEGORIES,
} from "../models/Facility.js";

import ApiError from "../utils/ApiError.js";

import {
  readBody,
  requireId,
  readString,
  readSlug,
  readEnum,
  readInteger,
  readBoolean,
} from "../utils/serviceValidation.js";

const FIELDS = [
  "name",
  "slug",
  "category",
  "description",
  "operatingHours",
  "accessInformation",
  "acceptsRequests",
  "isActive",
  "displayOrder",
];

function validateFacility(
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

  const limits = {
    name: 100,
    description: 2000,
    operatingHours: 200,
    accessInformation: 500,
  };

  for (const [key, max] of Object.entries(
    limits
  )) {
    if (Object.hasOwn(data, key)) {
      data[key] = readString(
        data[key],
        key,

        ["name", "description"].includes(key)
          ? 1
          : 0,

        max
      );
    }
  }

  if (Object.hasOwn(data, "slug")) {
    data.slug = readSlug(data.slug);
  }

  if (Object.hasOwn(data, "category")) {
    readEnum(
      data.category,
      FACILITY_CATEGORIES,
      "facility category"
    );
  }

  for (const key of [
    "acceptsRequests",
    "isActive",
  ]) {
    if (Object.hasOwn(data, key)) {
      readBoolean(data[key], key);
    }
  }

  if (Object.hasOwn(data, "displayOrder")) {
    data.displayOrder = readInteger(
      data.displayOrder,
      "display order",
      0,
      10000
    );
  }

  return data;
}

export const getFacilities = async (
  req,
  res
) => {
  const filter = {
    isActive: true,
  };

  if (req.query.category !== undefined) {
    filter.category = readEnum(
      req.query.category,
      FACILITY_CATEGORIES,
      "facility category"
    );
  }

  const data = await Facility.find(filter)
    .sort({
      displayOrder: 1,
      name: 1,
    });

  res.json({
    success: true,
    count: data.length,
    data,
  });
};

export const getFacilityBySlug = async (
  req,
  res
) => {
  const data = await Facility.findOne({
    slug: readSlug(req.params.slug),
    isActive: true,
  });

  if (!data) {
    throw ApiError.notFound(
      "Facility not found"
    );
  }

  res.json({
    success: true,
    data,
  });
};

export const getAdminFacilities = async (
  req,
  res
) => {
  const data = await Facility.find()
    .sort({
      displayOrder: 1,
      name: 1,
    });

  res.json({
    success: true,
    count: data.length,
    data,
  });
};

export const createFacility = async (
  req,
  res
) => {
  const data = await Facility.create(
    validateFacility(req.body)
  );

  res.status(201).json({
    success: true,
    message: "Facility created",
    data,
  });
};

export const updateFacility = async (
  req,
  res
) => {
  requireId(req.params.id, "facility ID");

  const input = validateFacility(
    req.body,
    true
  );

  if (!Object.keys(input).length) {
    throw ApiError.badRequest(
      "No facility fields supplied"
    );
  }

  const data =
    await Facility.findByIdAndUpdate(
      req.params.id,
      {
        $set: input,
        $inc: { __v: 1 },
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

  if (!data) {
    throw ApiError.notFound(
      "Facility not found"
    );
  }

  res.json({
    success: true,
    message: "Facility updated",
    data,
  });
};

export const deactivateFacility = (
  req,
  res
) => {
  req.body = {
    isActive: false,
    acceptsRequests: false,
  };

  return updateFacility(req, res);
};