
import mongoose from "mongoose";
import MenuItem from "../models/MenuItem.js";

const CATEGORIES = [
  "Breakfast",
  "Starters",
  "Mains",
  "Desserts",
  "Beverages",
];

const DIETARY_TAGS = [
  "Vegetarian",
  "Vegan",
  "Gluten-Free",
  "Halal",
];

const ALLOWED_FIELDS = [
  "name",
  "description",
  "category",
  "price",
  "image",
  "dietaryTags",
  "isAvailable",
  "isFeatured",
  "displayOrder",
];

const validateMenuData = (data, isCreate = false) => {
  if (isCreate) {
    for (const field of [
      "name",
      "description",
      "category",
      "price",
    ]) {
      if (data[field] === undefined || data[field] === null) {
        return `${field} is required`;
      }
    }
  }

  for (const field of ["name", "description"]) {
    if (data[field] !== undefined) {
      const maxLength = field === "name" ? 100 : 500;

      if (
        typeof data[field] !== "string" ||
        !data[field].trim() ||
        data[field].trim().length > maxLength
      ) {
        return `${field} must be a non-empty string of at most ${maxLength} characters`;
      }
    }
  }

  if (
    data.category !== undefined &&
    !CATEGORIES.includes(data.category)
  ) {
    return "Invalid menu category";
  }

  if (
    data.price !== undefined &&
    (typeof data.price !== "number" ||
      !Number.isFinite(data.price) ||
      data.price < 0)
  ) {
    return "Price must be a non-negative number";
  }

  if (
    data.image !== undefined &&
    (typeof data.image !== "string" ||
      data.image.length > 2000)
  ) {
    return "Image must be a string of at most 2000 characters";
  }

  if (data.dietaryTags !== undefined) {
    if (
      !Array.isArray(data.dietaryTags) ||
      !data.dietaryTags.every((tag) =>
        DIETARY_TAGS.includes(tag)
      )
    ) {
      return "Invalid dietary tags";
    }
  }

  for (const field of ["isAvailable", "isFeatured"]) {
    if (
      data[field] !== undefined &&
      typeof data[field] !== "boolean"
    ) {
      return `${field} must be true or false`;
    }
  }

  if (
    data.displayOrder !== undefined &&
    (!Number.isInteger(data.displayOrder) ||
      data.displayOrder < 0)
  ) {
    return "Display order must be a non-negative integer";
  }

  return null;
};

const sanitizeMenuData = (body) => {
  const data = {};

  for (const field of ALLOWED_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      data[field] = body[field];
    }
  }

  for (const field of ["name", "description", "image"]) {
    if (typeof data[field] === "string") {
      data[field] = data[field].trim();
    }
  }

  if (Array.isArray(data.dietaryTags)) {
    data.dietaryTags = [...new Set(data.dietaryTags)];
  }

  return data;
};

const isValidId = (id) => mongoose.isValidObjectId(id);

// PUBLIC — Browse available menu items
export const getPublicMenu = async (req, res) => {
  try {
    const { category, dietaryTag, featured } = req.query;

    const filter = { isAvailable: true };

    if (category) {
      if (!CATEGORIES.includes(category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid menu category",
        });
      }

      filter.category = category;
    }

    if (dietaryTag) {
      if (!DIETARY_TAGS.includes(dietaryTag)) {
        return res.status(400).json({
          success: false,
          message: "Invalid dietary tag",
        });
      }

      filter.dietaryTags = dietaryTag;
    }

    if (featured !== undefined) {
      if (featured !== "true" && featured !== "false") {
        return res.status(400).json({
          success: false,
          message: "Featured filter must be true or false",
        });
      }

      filter.isFeatured = featured === "true";
    }

    const items = await MenuItem.find(filter).sort({
      displayOrder: 1,
      category: 1,
      name: 1,
    });

    return res.status(200).json({
      success: true,
      count: items.length,
      data: items,
    });
  } catch (error) {
    console.error("Get public menu error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve menu",
    });
  }
};

// PUBLIC — View a single available menu item
export const getPublicMenuItemById = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid menu item ID",
      });
    }

    const item = await MenuItem.findOne({
      _id: req.params.id,
      isAvailable: true,
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Menu item not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: item,
    });
  } catch (error) {
    console.error("Get menu item error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve menu item",
    });
  }
};

// ADMIN — View all menu items, including unavailable items
export const getAdminMenu = async (req, res) => {
  try {
    const { category, availability, search } = req.query;
    const filter = {};

    if (category) {
      if (!CATEGORIES.includes(category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid menu category",
        });
      }

      filter.category = category;
    }

    if (availability !== undefined) {
      if (
        availability !== "true" &&
        availability !== "false"
      ) {
        return res.status(400).json({
          success: false,
          message: "Availability filter must be true or false",
        });
      }

      filter.isAvailable = availability === "true";
    }

    if (search !== undefined) {
      if (
        typeof search !== "string" ||
        search.length > 100
      ) {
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
        {
          description: {
            $regex: escapedSearch,
            $options: "i",
          },
        },
      ];
    }

    const items = await MenuItem.find(filter).sort({
      category: 1,
      displayOrder: 1,
      name: 1,
    });

    return res.status(200).json({
      success: true,
      count: items.length,
      data: items,
    });
  } catch (error) {
    console.error("Get admin menu error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve menu items",
    });
  }
};

// ADMIN — Create a menu item
export const createMenuItem = async (req, res) => {
  try {
    const data = sanitizeMenuData(req.body);

    const validationError = validateMenuData(data, true);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const item = await MenuItem.create(data);

    return res.status(201).json({
      success: true,
      message: "Menu item created successfully",
      data: item,
    });
  } catch (error) {
    console.error("Create menu item error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create menu item",
    });
  }
};

// ADMIN — Update a menu item
export const updateMenuItem = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid menu item ID",
      });
    }

    const data = sanitizeMenuData(req.body);

    if (Object.keys(data).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one field to update",
      });
    }

    const validationError = validateMenuData(data);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const item = await MenuItem.findByIdAndUpdate(
      req.params.id,
      { $set: data },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Menu item not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Menu item updated successfully",
      data: item,
    });
  } catch (error) {
    console.error("Update menu item error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update menu item",
    });
  }
};

// ADMIN — Hide a menu item without deleting it
export const deactivateMenuItem = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid menu item ID",
      });
    }

    const item = await MenuItem.findByIdAndUpdate(
      req.params.id,
      { $set: { isAvailable: false } },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Menu item not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Menu item deactivated successfully",
      data: item,
    });
  } catch (error) {
    console.error("Deactivate menu item error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to deactivate menu item",
    });
  }
};
