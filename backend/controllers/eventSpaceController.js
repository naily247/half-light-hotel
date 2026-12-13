
import mongoose from "mongoose";
import EventSpace from "../models/EventSpace.js";

import EventBooking from "../models/EventBooking.js";

import ApiError from "../utils/ApiError.js";

import {
  lockEventSpace,
  withInventoryTransaction,
} from "../services/eventInventoryService.js";

// ---------------------------------------------------------
// HELPERS
// ---------------------------------------------------------

const ALLOWED_FIELDS = [
  "name",
  "slug",
  "description",
  "shortDescription",
  "capacity",
  "area",
  "location",
  "amenities",
  "eventTypes",
  "images",
  "startingPrice",
  "isFeatured",
  "isActive",
  "displayOrder",
];

const STRING_FIELDS = [
  "name",
  "description",
  "shortDescription",
  "location",
];

const ARRAY_FIELDS = [
  "amenities",
  "eventTypes",
  "images",
];

const getAllowedData = (body) => {
  const data = {};

  for (const field of ALLOWED_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      data[field] = body[field];
    }
  }

  return data;
};

const createSlug = (name) =>
  name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const validateEventSpace = (data, isCreate = false) => {
  if (isCreate) {
    for (const field of ["name", "description", "capacity"]) {
      if (data[field] === undefined || data[field] === null) {
        return `${field} is required`;
      }
    }
  }

  const maxLengths = {
    name: 100,
    description: 2000,
    shortDescription: 250,
    location: 150,
  };

  for (const field of STRING_FIELDS) {
    if (data[field] !== undefined) {
      if (
        typeof data[field] !== "string" ||
        data[field].trim().length > maxLengths[field] ||
        (["name", "description"].includes(field) &&
          !data[field].trim())
      ) {
        return `Invalid ${field}`;
      }
    }
  }

  if (
    data.slug !== undefined &&
    (typeof data.slug !== "string" ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.slug))
  ) {
    return "Slug must contain lowercase letters, numbers, and hyphens only";
  }

  if (
    data.capacity !== undefined &&
    (!Number.isInteger(data.capacity) || data.capacity < 1)
  ) {
    return "Capacity must be a positive integer";
  }

  for (const field of ["area", "startingPrice"]) {
    if (
      data[field] !== undefined &&
      (typeof data[field] !== "number" ||
        !Number.isFinite(data[field]) ||
        data[field] < 0)
    ) {
      return `${field} must be a non-negative number`;
    }
  }

  if (
    data.displayOrder !== undefined &&
    (!Number.isInteger(data.displayOrder) ||
      data.displayOrder < 0)
  ) {
    return "Display order must be a non-negative integer";
  }

  for (const field of ["isFeatured", "isActive"]) {
    if (
      data[field] !== undefined &&
      typeof data[field] !== "boolean"
    ) {
      return `${field} must be true or false`;
    }
  }

  for (const field of ARRAY_FIELDS) {
    if (data[field] !== undefined) {
      if (
        !Array.isArray(data[field]) ||
        data[field].length > 30 ||
        !data[field].every(
          (value) =>
            typeof value === "string" &&
            value.trim().length > 0 &&
            value.trim().length <= 500
        )
      ) {
        return `${field} must be an array of valid strings (maximum 30)`;
      }
    }
  }

  return null;
};

const normalizeEventSpaceData = (data) => {
  const normalized = { ...data };

  for (const field of STRING_FIELDS) {
    if (typeof normalized[field] === "string") {
      normalized[field] = normalized[field].trim();
    }
  }

  if (typeof normalized.slug === "string") {
    normalized.slug = normalized.slug.trim().toLowerCase();
  }

  for (const field of ARRAY_FIELDS) {
    if (Array.isArray(normalized[field])) {
      normalized[field] = [
        ...new Set(normalized[field].map((value) => value.trim())),
      ];
    }
  }

  return normalized;
};

const handleError = (res, error, message) => {
  if (error.isOperational) {
  return res.status(error.statusCode).json({
    success: false,
    message: error.message,
    code: error.code,
  });
}
  console.error(message, error);

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "An event space with this slug already exists",
    });
  }

  if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  return res.status(500).json({
    success: false,
    message,
  });
};

// ---------------------------------------------------------
// PUBLIC — LIST ACTIVE EVENT SPACES
// ---------------------------------------------------------

export const getPublicEventSpaces = async (req, res) => {
  try {
    const filter = { isActive: true };

    if (req.query.featured !== undefined) {
      if (!["true", "false"].includes(req.query.featured)) {
        return res.status(400).json({
          success: false,
          message: "Featured filter must be true or false",
        });
      }

      filter.isFeatured = req.query.featured === "true";
    }

    const spaces = await EventSpace.find(filter).sort({
      displayOrder: 1,
      name: 1,
    });

    return res.status(200).json({
      success: true,
      count: spaces.length,
      data: spaces,
    });
  } catch (error) {
    return handleError(res, error, "Unable to retrieve event spaces");
  }
};

// ---------------------------------------------------------
// PUBLIC — VIEW ACTIVE EVENT SPACE BY SLUG
// ---------------------------------------------------------

export const getPublicEventSpaceBySlug = async (req, res) => {
  try {
    const space = await EventSpace.findOne({
      slug: req.params.slug,
      isActive: true,
    });

    if (!space) {
      return res.status(404).json({
        success: false,
        message: "Event space not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: space,
    });
  } catch (error) {
    return handleError(res, error, "Unable to retrieve event space");
  }
};

// ---------------------------------------------------------
// ADMIN — LIST ALL EVENT SPACES
// ---------------------------------------------------------

export const getAdminEventSpaces = async (req, res) => {
  try {
    const { active, search } = req.query;
    const filter = {};

    if (active !== undefined) {
      if (!["true", "false"].includes(active)) {
        return res.status(400).json({
          success: false,
          message: "Active filter must be true or false",
        });
      }

      filter.isActive = active === "true";
    }

    if (search !== undefined) {
      if (typeof search !== "string" || search.length > 100) {
        return res.status(400).json({
          success: false,
          message: "Search must be 100 characters or fewer",
        });
      }

      const escapedSearch = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        { name: { $regex: escapedSearch, $options: "i" } },
        { location: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    const spaces = await EventSpace.find(filter).sort({
      displayOrder: 1,
      name: 1,
    });

    return res.status(200).json({
      success: true,
      count: spaces.length,
      data: spaces,
    });
  } catch (error) {
    return handleError(res, error, "Unable to retrieve event spaces");
  }
};

// ---------------------------------------------------------
// ADMIN — VIEW EVENT SPACE BY ID
// ---------------------------------------------------------

export const getAdminEventSpaceById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event space ID",
      });
    }

    const space = await EventSpace.findById(req.params.id);

    if (!space) {
      return res.status(404).json({
        success: false,
        message: "Event space not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: space,
    });
  } catch (error) {
    return handleError(res, error, "Unable to retrieve event space");
  }
};

// ---------------------------------------------------------
// ADMIN — CREATE EVENT SPACE
// ---------------------------------------------------------

export const createEventSpace = async (req, res) => {
  try {
    const data = getAllowedData(req.body);

    if (typeof data.name === "string" && !data.slug) {
      data.slug = createSlug(data.name);
    }

    const validationError = validateEventSpace(data, true);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const space = await EventSpace.create(
      normalizeEventSpaceData(data)
    );

    return res.status(201).json({
      success: true,
      message: "Event space created successfully",
      data: space,
    });
  } catch (error) {
    return handleError(res, error, "Unable to create event space");
  }
};

// ---------------------------------------------------------
// ADMIN — UPDATE EVENT SPACE
// ---------------------------------------------------------

export const updateEventSpace = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event space ID",
      });
    }

    const data = getAllowedData(req.body);

    if (Object.keys(data).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one field to update",
      });
    }

    const validationError = validateEventSpace(data);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

const space =
  await withInventoryTransaction(
    async (session) => {
      const current = await lockEventSpace(
        req.params.id,
        session
      );

      const changes =
        normalizeEventSpaceData(data);

      const activeFilter = {
        eventSpace: current._id,

        $or: [
          {
            status: "In Progress",
          },
          {
            status: "Confirmed",
            reservedUntil: {
              $gt: new Date(),
            },
          },
        ],
      };

      if (changes.isActive === false) {
        const active =
          await EventBooking.exists(
            activeFilter
          ).session(session);

        if (active) {
          throw ApiError.conflict(
            "Resolve active event bookings before deactivating this venue"
          );
        }
      }

      if (
        changes.capacity !== undefined &&
        changes.capacity < current.capacity
      ) {
        const conflict =
          await EventBooking.exists({
            ...activeFilter,

            expectedGuests: {
              $gt: changes.capacity,
            },
          }).session(session);

        if (conflict) {
          throw ApiError.conflict(
            "The proposed capacity is below an existing event's guest count"
          );
        }
      }

      Object.assign(
        current,
        changes
      );

      await current.save({
        session,
      });

      return current;
    }
  );

    if (!space) {
      return res.status(404).json({
        success: false,
        message: "Event space not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Event space updated successfully",
      data: space,
    });
  } catch (error) {
    return handleError(res, error, "Unable to update event space");
  }
};

// ---------------------------------------------------------
// ADMIN — DEACTIVATE EVENT SPACE
// ---------------------------------------------------------

export const deactivateEventSpace = (
  req,
  res
) => {
  req.body = {
    isActive: false,
  };

  return updateEventSpace(
    req,
    res
  );
};
