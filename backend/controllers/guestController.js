import Guest from "../models/Guest.js";
import Booking from "../models/Booking.js";

import ApiError from "../utils/ApiError.js";

import {
  isPlainObject,
  isValidObjectId,
  isValidString,
  isValidPhone,
  isValidBoolean,
  normalizePhone,
  escapeRegex,
  pickAllowedFields,
} from "../utils/validation.js";

import {
  getPagination,
  paginateModel,
} from "../utils/pagination.js";

const assertGuestId = (id) => {
  if (
    typeof id !== "string" ||
    !isValidObjectId(id)
  ) {
    throw ApiError.badRequest(
      "Invalid guest ID"
    );
  }
};

// ---------------------------------------------------------
// GUEST LIST
// GET /api/guests
// ---------------------------------------------------------

export const getGuests = async (req, res) => {
  const filter = {};

  const { search, isActive } = req.query;

  if (search !== undefined) {
    if (
      !isValidString(search, {
        min: 1,
        max: 100,
      })
    ) {
      throw ApiError.badRequest(
        "Invalid search query"
      );
    }

    const regex = new RegExp(
      escapeRegex(search),
      "i"
    );

    filter.$or = [
      { name: regex },
      { email: regex },
      { phone: regex },
    ];
  }

  if (isActive !== undefined) {
    if (!["true", "false"].includes(isActive)) {
      throw ApiError.badRequest(
        "Invalid account status"
      );
    }

    filter.isActive =
      isActive === "true";
  }

  const result = await paginateModel({
    model: Guest,
    filter,
    pagination: getPagination(req.query),
  });

  return res.status(200).json({
    success: true,
    count: result.data.length,
    data: result.data,
    pagination: result.pagination,
  });
};

// ---------------------------------------------------------
// GUEST PROFILE
// GET /api/guests/:id
// ---------------------------------------------------------

export const getGuestById = async (
  req,
  res
) => {
  assertGuestId(req.params.id);

  const guest = await Guest.findById(
    req.params.id
  );

  if (!guest) {
    throw ApiError.notFound(
      "Guest not found"
    );
  }

  const [
    totalBookings,
    completedStays,
    activeBookings,
  ] = await Promise.all([
    Booking.countDocuments({
      guest: guest._id,
    }),

    Booking.countDocuments({
      guest: guest._id,
      status: "Checked Out",
    }),

    Booking.countDocuments({
      guest: guest._id,

      $or: [
        {
          status: {
            $in: [
              "Confirmed",
              "Checked In",
            ],
          },
        },
        {
          status: "Pending",
          $or: [
            { expiresAt: null },
            {
              expiresAt: {
                $gt: new Date(),
              },
            },
          ],
        },
      ],
    }),
  ]);

  return res.status(200).json({
    success: true,

    data: {
      ...guest.toObject(),

      statistics: {
        totalBookings,
        completedStays,
        activeBookings,
      },
    },
  });
};

// ---------------------------------------------------------
// GUEST BOOKING HISTORY
// GET /api/guests/:id/bookings
// ---------------------------------------------------------

export const getGuestBookings = async (
  req,
  res
) => {
  assertGuestId(req.params.id);

  const guest = await Guest.exists({
    _id: req.params.id,
  });

  if (!guest) {
    throw ApiError.notFound(
      "Guest not found"
    );
  }

  const result = await paginateModel({
    model: Booking,

    filter: {
      guest: req.params.id,
    },

    populate: [
      {
        path: "roomType",
        select: "name slug",
      },
      {
        path: "room",
        select: "roomNumber floor",
      },
    ],

    pagination:
      getPagination(req.query),
  });

  return res.status(200).json({
    success: true,
    count: result.data.length,
    data: result.data,
    pagination: result.pagination,
  });
};

// ---------------------------------------------------------
// UPDATE INTERNAL GUEST PROFILE
// PATCH /api/guests/:id
// ---------------------------------------------------------

export const updateGuest = async (
  req,
  res
) => {
  assertGuestId(req.params.id);

  if (!isPlainObject(req.body)) {
    throw ApiError.badRequest(
      "Invalid request body"
    );
  }

  const allowedFields = [
    "name",
    "phone",
    "nationality",
    "preferences",
    "notes",
    "isActive",
  ];

  const unexpected = Object.keys(
    req.body
  ).filter(
    (key) => !allowedFields.includes(key)
  );

  if (unexpected.length) {
    throw ApiError.badRequest(
      `Unexpected fields: ${unexpected.join(", ")}`
    );
  }

  const data = pickAllowedFields(
    req.body,
    allowedFields
  );

  if (!Object.keys(data).length) {
    throw ApiError.badRequest(
      "No guest fields supplied"
    );
  }

  const stringLimits = {
    name: 100,
    nationality: 100,
    preferences: 1000,
    notes: 1000,
  };

  for (const [key, max] of Object.entries(
    stringLimits
  )) {
    if (!Object.hasOwn(data, key)) {
      continue;
    }

    if (
      !isValidString(data[key], {
        min: key === "name" ? 1 : 0,
        max,
      })
    ) {
      throw ApiError.badRequest(
        `Invalid ${key}`
      );
    }

    data[key] = data[key].trim();
  }

  if (Object.hasOwn(data, "phone")) {
    if (!isValidPhone(data.phone)) {
      throw ApiError.badRequest(
        "Invalid phone number"
      );
    }

    data.phone = normalizePhone(
      data.phone
    );
  }

  if (
    Object.hasOwn(data, "isActive") &&
    !isValidBoolean(data.isActive)
  ) {
    throw ApiError.badRequest(
      "Invalid guest status"
    );
  }

  const guest = await Guest.findByIdAndUpdate(
    req.params.id,
    { $set: data },
    {
      returnDocument: "after",
      runValidators: true,
    }
  );

  if (!guest) {
    throw ApiError.notFound(
      "Guest not found"
    );
  }

  return res.status(200).json({
    success: true,
    message: "Guest profile updated",
    data: guest,
  });
};

// ---------------------------------------------------------
// GUEST SUMMARY
// GET /api/guests/summary
// ---------------------------------------------------------

export const getGuestSummary = async (
  req,
  res
) => {
  const [
    totalGuests,
    activeGuests,
    inactiveGuests,
    returningGuests,
  ] = await Promise.all([
    Guest.countDocuments(),

    Guest.countDocuments({
      isActive: true,
    }),

    Guest.countDocuments({
      isActive: false,
    }),

    Booking.aggregate([
      {
        $match: {
          guest: { $ne: null },
          status: "Checked Out",
        },
      },
      {
        $group: {
          _id: "$guest",
          stays: { $sum: 1 },
        },
      },
      {
        $match: {
          stays: { $gte: 2 },
        },
      },
      {
        $count: "total",
      },
    ]),
  ]);

  return res.status(200).json({
    success: true,

    data: {
      totalGuests,
      activeGuests,
      inactiveGuests,

      returningGuests:
        returningGuests[0]?.total ?? 0,
    },
  });
};