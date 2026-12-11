import DiningVenue from "../models/DiningVenue.js";

import DiningTable, {
  TABLE_STATUSES,
} from "../models/DiningTable.js";

import DiningReservation from
  "../models/DiningReservation.js";

import ApiError from "../utils/ApiError.js";

import {
  getPagination,
  paginateModel,
} from "../utils/pagination.js";

import {
  isValidTime,
} from "../utils/hotelDateTime.js";

import {
  readBody,
  requireId,
  readString,
  readInteger,
  readBoolean,
  readEnum,
  readSlug,
} from "../utils/serviceValidation.js";

import {
  withInventoryTransaction,
  lockVenue,
  futureDiningFilter,
} from "../services/diningInventoryService.js";

const VENUE_FIELDS = [
  "name",
  "slug",
  "category",
  "description",
  "openingTime",
  "closingTime",
  "operatingDays",
  "reservationDuration",
  "acceptsReservations",
  "isActive",
  "displayOrder",
];

const TABLE_FIELDS = [
  "tableNumber",
  "capacity",
  "location",
  "status",
  "notes",
];

const SCHEDULE_FIELDS = [
  "openingTime",
  "closingTime",
  "operatingDays",
  "reservationDuration",
];

function validateVenue(body, partial = false) {
  const data = readBody(body, VENUE_FIELDS);

  if (!partial) {
    for (const key of [
      "name",
      "slug",
      "category",
      "description",
      "openingTime",
      "closingTime",
    ]) {
      if (!Object.hasOwn(data, key)) {
        throw ApiError.badRequest(
          `${key} is required`
        );
      }
    }
  }

  for (const key of [
    "name",
    "category",
    "description",
  ]) {
    if (Object.hasOwn(data, key)) {
      data[key] = readString(
        data[key],
        key,
        1,
        key === "description" ? 2000 : 100
      );
    }
  }

  if (Object.hasOwn(data, "slug")) {
    data.slug = readSlug(data.slug);
  }

  for (const key of [
    "openingTime",
    "closingTime",
  ]) {
    if (
      Object.hasOwn(data, key) &&
      !isValidTime(data[key])
    ) {
      throw ApiError.badRequest(
        `Invalid ${key}`
      );
    }
  }

  if (Object.hasOwn(data, "operatingDays")) {
    if (
      !Array.isArray(data.operatingDays) ||
      !data.operatingDays.length ||
      !data.operatingDays.every(
        (day) =>
          Number.isInteger(day) &&
          day >= 0 &&
          day <= 6
      )
    ) {
      throw ApiError.badRequest(
        "Invalid operating days"
      );
    }

    data.operatingDays = [
      ...new Set(data.operatingDays),
    ];
  }

  if (
    Object.hasOwn(data, "reservationDuration")
  ) {
    data.reservationDuration = readInteger(
      data.reservationDuration,
      "reservation duration",
      30,
      360
    );
  }

  if (Object.hasOwn(data, "displayOrder")) {
    data.displayOrder = readInteger(
      data.displayOrder,
      "display order",
      0,
      10000
    );
  }

  for (const key of [
    "acceptsReservations",
    "isActive",
  ]) {
    if (Object.hasOwn(data, key)) {
      readBoolean(data[key], key);
    }
  }

  return data;
}

function validateTable(body, partial = false) {
  const data = readBody(body, TABLE_FIELDS);

  if (!partial) {
    for (const key of [
      "tableNumber",
      "capacity",
    ]) {
      if (!Object.hasOwn(data, key)) {
        throw ApiError.badRequest(
          `${key} is required`
        );
      }
    }
  }

  if (Object.hasOwn(data, "tableNumber")) {
    data.tableNumber = readString(
      data.tableNumber,
      "table number",
      1,
      30
    );
  }

  if (Object.hasOwn(data, "capacity")) {
    data.capacity = readInteger(
      data.capacity,
      "capacity",
      1,
      12
    );
  }

  if (Object.hasOwn(data, "status")) {
    readEnum(
      data.status,
      TABLE_STATUSES,
      "table status"
    );
  }

  for (const key of ["location", "notes"]) {
    if (Object.hasOwn(data, key)) {
      data[key] = readString(
        data[key],
        key,
        0,
        key === "location" ? 100 : 500
      );
    }
  }

  return data;
}

// PUBLIC — active dining venues
export const getDiningVenues = async (
  req,
  res
) => {
  const data = await DiningVenue.find({
    isActive: true,
  }).sort({
    displayOrder: 1,
    name: 1,
  });

  res.json({
    success: true,
    count: data.length,
    data,
  });
};

// PUBLIC — venue by slug
export const getDiningVenue = async (
  req,
  res
) => {
  const data = await DiningVenue.findOne({
    slug: readSlug(req.params.slug),
    isActive: true,
  });

  if (!data) {
    throw ApiError.notFound(
      "Dining venue not found"
    );
  }

  res.json({ success: true, data });
};

// ADMIN — all venues
export const getAdminDiningVenues = async (
  req,
  res
) => {
  const data = await DiningVenue.find()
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

// ADMIN — create venue
export const createDiningVenue = async (
  req,
  res
) => {
  const data = await DiningVenue.create(
    validateVenue(req.body)
  );

  res.status(201).json({
    success: true,
    message: "Dining venue created",
    data,
  });
};

// ADMIN — update venue
export const updateDiningVenue = async (
  req,
  res
) => {
  requireId(req.params.id, "venue ID");

  const changes = validateVenue(
    req.body,
    true
  );

  if (!Object.keys(changes).length) {
    throw ApiError.badRequest(
      "No venue fields supplied"
    );
  }

  const data = await withInventoryTransaction(
    async (session) => {
      const venue = await lockVenue(
        req.params.id,
        session
      );

      const changesSchedule =
        SCHEDULE_FIELDS.some(
          (key) =>
            Object.hasOwn(changes, key)
        );

      if (
        changesSchedule ||
        changes.isActive === false
      ) {
        const existing =
          await DiningReservation.exists({
            venue: venue._id,
            ...futureDiningFilter(),
          }).session(session);

        if (existing) {
          throw ApiError.conflict(
            "Resolve active reservations before changing operating schedules or deactivating this venue"
          );
        }
      }

      Object.assign(venue, changes);

      await venue.save({ session });

      return venue;
    }
  );

  res.json({
    success: true,
    message: "Dining venue updated",
    data,
  });
};

export const deactivateDiningVenue = (
  req,
  res
) => {
  req.body = { isActive: false };

  return updateDiningVenue(req, res);
};

// ADMIN — table inventory
export const getDiningTables = async (
  req,
  res
) => {
  requireId(
    req.params.venueId,
    "venue ID"
  );

  const filter = {
    venue: req.params.venueId,
  };

  if (req.query.status !== undefined) {
    filter.status = readEnum(
      req.query.status,
      TABLE_STATUSES,
      "table status"
    );
  }

  const result = await paginateModel({
    model: DiningTable,
    filter,

    sort: {
      tableNumber: 1,
      _id: 1,
    },

    pagination: getPagination(req.query, {
      defaultLimit: 50,
    }),
  });

  res.json({
    success: true,
    count: result.data.length,
    ...result,
  });
};

// ADMIN — add physical table
export const createDiningTable = async (
  req,
  res
) => {
  requireId(
    req.params.venueId,
    "venue ID"
  );

  const input = validateTable(req.body);

  const data = await withInventoryTransaction(
    async (session) => {
      const venue = await lockVenue(
        req.params.venueId,
        session
      );

      if (!venue.isActive) {
        throw ApiError.conflict(
          "Cannot add tables to an inactive venue"
        );
      }

      const [table] = await DiningTable.create(
        [
          {
            ...input,
            venue: venue._id,
          },
        ],
        { session }
      );

      return table;
    }
  );

  res.status(201).json({
    success: true,
    message: "Dining table created",
    data,
  });
};

// ADMIN — update physical table
export const updateDiningTable = async (
  req,
  res
) => {
  requireId(
    req.params.venueId,
    "venue ID"
  );

  requireId(
    req.params.tableId,
    "table ID"
  );

  const changes = validateTable(
    req.body,
    true
  );

  if (!Object.keys(changes).length) {
    throw ApiError.badRequest(
      "No table fields supplied"
    );
  }

  const data = await withInventoryTransaction(
    async (session) => {
      await lockVenue(
        req.params.venueId,
        session
      );

      const table = await DiningTable.findOne({
        _id: req.params.tableId,
        venue: req.params.venueId,
      }).session(session);

      if (!table) {
        throw ApiError.notFound(
          "Dining table not found"
        );
      }

      const reducesInventory =
        (
          changes.capacity !== undefined &&
          changes.capacity < table.capacity
        ) ||
        (
          changes.status !== undefined &&
          changes.status !== "Available"
        );

      if (reducesInventory) {
        const booking =
          await DiningReservation.exists({
            venue: table.venue,

            $and: [
              futureDiningFilter(),
              {
                $or: [
                  { table: table._id },
                  { table: null },
                ],
              },
            ],
          }).session(session);

        if (booking) {
          throw ApiError.conflict(
            "Table has an active or unresolved reservation"
          );
        }
      }

      Object.assign(table, changes);

      await table.save({ session });

      return table;
    }
  );

  res.json({
    success: true,
    message: "Dining table updated",
    data,
  });
};

export const deactivateDiningTable = (
  req,
  res
) => {
  req.body = {
    status: "Inactive",
  };

  return updateDiningTable(req, res);
};