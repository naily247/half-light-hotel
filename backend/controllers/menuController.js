import MenuItem, {
  MENU_CATEGORIES,
  DIETARY_TAGS,
} from "../models/MenuItem.js";

import DiningVenue from "../models/DiningVenue.js";

import ApiError from "../utils/ApiError.js";

import {
  isValidAmount,
  escapeRegex,
} from "../utils/validation.js";

import {
  getPagination,
  paginateModel,
} from "../utils/pagination.js";

import {
  readBody,
  requireId,
  readString,
  readInteger,
  readBoolean,
  readBooleanQuery,
  readEnum,
} from "../utils/serviceValidation.js";

const ALLOWED_FIELDS = [
  "name",
  "description",
  "category",
  "cuisine",
  "venues",
  "price",
  "image",
  "dietaryTags",
  "allergens",
  "isAvailable",
  "isFeatured",
  "displayOrder",
];

const POPULATE = {
  path: "venues",
  select: "name slug isActive",
};

async function validateMenuData(
  body,
  partial = false
) {
  const data = readBody(
    body,
    ALLOWED_FIELDS
  );

  if (!partial) {
    for (const key of [
      "name",
      "description",
      "category",
      "price",
    ]) {
      if (!Object.hasOwn(data, key)) {
        throw ApiError.badRequest(
          `${key} is required`
        );
      }
    }
  }

  const stringFields = {
    name: 100,
    description: 500,
    cuisine: 100,
    image: 2000,
  };

  for (const [key, max] of Object.entries(
    stringFields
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

  if (Object.hasOwn(data, "category")) {
    readEnum(
      data.category,
      MENU_CATEGORIES,
      "menu category"
    );
  }

  if (
    Object.hasOwn(data, "price") &&
    !isValidAmount(data.price)
  ) {
    throw ApiError.badRequest(
      "Price must be a valid non-negative monetary amount"
    );
  }

  if (Object.hasOwn(data, "venues")) {
    if (
      !Array.isArray(data.venues) ||
      data.venues.length > 50
    ) {
      throw ApiError.badRequest(
        "Invalid venue list"
      );
    }

    data.venues = [
      ...new Set(
        data.venues.map(
          (id) =>
            requireId(id, "venue ID")
        )
      ),
    ];

    const venueCount =
      await DiningVenue.countDocuments({
        _id: {
          $in: data.venues,
        },
      });

    if (venueCount !== data.venues.length) {
      throw ApiError.badRequest(
        "One or more dining venues do not exist"
      );
    }
  }

  if (Object.hasOwn(data, "dietaryTags")) {
    if (
      !Array.isArray(data.dietaryTags) ||
      !data.dietaryTags.every(
        (tag) => DIETARY_TAGS.includes(tag)
      )
    ) {
      throw ApiError.badRequest(
        "Invalid dietary tags"
      );
    }

    data.dietaryTags = [
      ...new Set(data.dietaryTags),
    ];
  }

  if (Object.hasOwn(data, "allergens")) {
    if (
      !Array.isArray(data.allergens) ||
      data.allergens.length > 30
    ) {
      throw ApiError.badRequest(
        "Invalid allergens list"
      );
    }

    data.allergens = [
      ...new Set(
        data.allergens.map(
          (value) =>
            readString(
              value,
              "allergen",
              1,
              100
            )
        )
      ),
    ];
  }

  for (const key of [
    "isAvailable",
    "isFeatured",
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

async function buildMenuFilter(
  query,
  publicOnly = true
) {
  const filter = publicOnly
    ? { isAvailable: true }
    : {};

  const {
    category,
    cuisine,
    venue,
    dietaryTag,
    featured,
    availability,
    search,
  } = query;

  if (category !== undefined) {
    filter.category = readEnum(
      category,
      MENU_CATEGORIES,
      "menu category"
    );
  }

  if (cuisine !== undefined) {
    filter.cuisine = new RegExp(
      `^${escapeRegex(
        readString(cuisine, "cuisine", 1, 100)
      )}$`,
      "i"
    );
  }

  if (venue !== undefined) {
    requireId(venue, "venue ID");

    const selectedVenue =
      await DiningVenue.findOne({
        _id: venue,

        ...(publicOnly
          ? { isActive: true }
          : {}),
      });

    if (!selectedVenue) {
      throw ApiError.notFound(
        "Dining venue not found"
      );
    }

    filter.venues = selectedVenue._id;
  }

  if (dietaryTag !== undefined) {
    filter.dietaryTags = readEnum(
      dietaryTag,
      DIETARY_TAGS,
      "dietary tag"
    );
  }

  if (featured !== undefined) {
    filter.isFeatured =
      readBooleanQuery(
        featured,
        "featured filter"
      );
  }

  if (
    !publicOnly &&
    availability !== undefined
  ) {
    filter.isAvailable =
      readBooleanQuery(
        availability,
        "availability filter"
      );
  }

  if (search !== undefined) {
    const regex = new RegExp(
      escapeRegex(
        readString(
          search,
          "search",
          1,
          100
        )
      ),
      "i"
    );

    filter.$or = [
      { name: regex },
      { description: regex },
    ];
  }

  return filter;
}

async function sendMenu(
  req,
  res,
  publicOnly
) {
  const filter = await buildMenuFilter(
    req.query,
    publicOnly
  );

  const result = await paginateModel({
    model: MenuItem,

    filter,

    populate: POPULATE,

    sort: {
      displayOrder: 1,
      category: 1,
      name: 1,
      _id: 1,
    },

    pagination: getPagination(
      req.query,
      {
        defaultLimit: 50,
      }
    ),
  });

  res.json({
    success: true,
    count: result.data.length,
    ...result,
  });
}

// PUBLIC — browse menu
export const getPublicMenu = (
  req,
  res
) => sendMenu(req, res, true);

// PUBLIC — individual item
export const getPublicMenuItemById =
  async (req, res) => {
    requireId(req.params.id, "menu item ID");

    const data = await MenuItem.findOne({
      _id: req.params.id,
      isAvailable: true,
    }).populate(POPULATE);

    if (!data) {
      throw ApiError.notFound(
        "Menu item not found"
      );
    }

    res.json({
      success: true,
      data,
    });
  };

// ADMIN — full menu
export const getAdminMenu = (
  req,
  res
) => sendMenu(req, res, false);

// ADMIN — create item
export const createMenuItem =
  async (req, res) => {
    const input =
      await validateMenuData(req.body);

    const data = await MenuItem.create(
      input
    );

    res.status(201).json({
      success: true,
      message: "Menu item created successfully",
      data,
    });
  };

// ADMIN — update item
export const updateMenuItem =
  async (req, res) => {
    requireId(req.params.id, "menu item ID");

    const input =
      await validateMenuData(
        req.body,
        true
      );

    if (!Object.keys(input).length) {
      throw ApiError.badRequest(
        "Provide at least one field to update"
      );
    }

    const data =
      await MenuItem.findByIdAndUpdate(
        req.params.id,
        {
          $set: input,
        },
        {
          returnDocument: "after",
          runValidators: true,
        }
      );

    if (!data) {
      throw ApiError.notFound(
        "Menu item not found"
      );
    }

    res.json({
      success: true,
      message: "Menu item updated successfully",
      data,
    });
  };

// ADMIN — deactivate item
export const deactivateMenuItem = (
  req,
  res
) => {
  req.body = {
    isAvailable: false,
  };

  return updateMenuItem(req, res);
};