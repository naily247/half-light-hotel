import Room, {
  ROOM_STATUSES,
  HOUSEKEEPING_STATUSES,
} from "../models/Room.js";

import RoomType from "../models/RoomType.js";
import Booking from "../models/Booking.js";

import HousekeepingTask from
  "../models/HousekeepingTask.js";

import ApiError from "../utils/ApiError.js";

import {
  isPlainObject,
  isValidObjectId,
  isValidString,
  isValidAmount,
  isValidBoolean,
  parseInteger,
  escapeRegex,
  pickAllowedFields,
} from "../utils/validation.js";

import {
  validateStayDates,
} from "../utils/validateStayDates.js";

import {
  getHotelTodayUTC,
} from "../utils/hotelDateTime.js";

import {
  getPagination,
  paginateModel,
} from "../utils/pagination.js";

import {
  getAvailableRooms,
  getActiveBookingFilter,
  withInventoryTransaction,
  lockRoomType,
  lockRoomTypes,
} from "../services/inventoryService.js";

// ---------------------------------------------------------
// CONFIGURATION
// ---------------------------------------------------------

const ROOM_TYPE_FIELDS = [
  "name",
  "slug",
  "description",
  "capacity",
  "bedType",
  "roomSize",
  "amenities",
  "pricePerNight",
  "images",
  "featured",
  "isActive",
  "displayOrder",
  "view",
  "hasBalcony",
];

const ROOM_FIELDS = [
  "roomNumber",
  "roomType",
  "floor",
  "status",
  "notes",
  "maintenanceReason",
];

const ROOM_TYPE_POPULATE = {
  path: "roomType",

  select:
    "name slug capacity bedType roomSize pricePerNight isActive",
};

// ---------------------------------------------------------
// HELPERS
// ---------------------------------------------------------

const assertId = (
  value,
  label = "ID"
) => {
  if (
    typeof value !== "string" ||
    !isValidObjectId(value)
  ) {
    throw ApiError.badRequest(
      `Invalid ${label}`
    );
  }
};

const validateAllowedFields = (
  body,
  fields
) => {
  if (!isPlainObject(body)) {
    throw ApiError.badRequest(
      "Invalid request body"
    );
  }

  const unexpected =
    Object.keys(body).filter(
      (key) =>
        !fields.includes(key)
    );

  if (unexpected.length) {
    throw ApiError.badRequest(
      `Unexpected fields: ${unexpected.join(", ")}`
    );
  }

  return pickAllowedFields(
    body,
    fields
  );
};

const activeFutureBookingFilter = () => ({
  $and: [
    getActiveBookingFilter(),

    {
      $or: [
        {
          checkOut: {
            $gt: getHotelTodayUTC(),
          },
        },

        {
          status: "Checked In",
        },
      ],
    },
  ],
});

const assertRoomHasNoBookings =
  async (roomId, session) => {
    const booking =
      await Booking.exists({
        room: roomId,

        ...activeFutureBookingFilter(),
      }).session(session);

    if (booking) {
      throw ApiError.conflict(
        "Room has an active or upcoming reservation"
      );
    }
  };

// ---------------------------------------------------------
// ROOM TYPE DATA VALIDATION
// ---------------------------------------------------------

const validateRoomTypeData = (
  body,
  partial = false
) => {
  const data =
    validateAllowedFields(
      body,
      ROOM_TYPE_FIELDS
    );

  const required = [
    "name",
    "slug",
    "description",
    "capacity",
    "bedType",
    "roomSize",
    "pricePerNight",
  ];

  if (!partial) {
    for (const key of required) {
      if (
        !Object.hasOwn(data, key)
      ) {
        throw ApiError.badRequest(
          `${key} is required`
        );
      }
    }
  }

  const limits = {
    name: 100,
    slug: 100,
    description: 5000,
    bedType: 100,
    view: 100,
  };

  for (
    const [key, max]
    of Object.entries(limits)
  ) {
    if (!Object.hasOwn(data, key)) {
      continue;
    }

    if (
      !isValidString(
        data[key],
        {
          min:
            key === "view" ? 0 : 1,

          max,
        }
      )
    ) {
      throw ApiError.badRequest(
        `Invalid ${key}`
      );
    }

    data[key] =
      data[key].trim();
  }

  if (
    Object.hasOwn(data, "slug")
  ) {
    data.slug =
      data.slug.toLowerCase();

    if (
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/
        .test(data.slug)
    ) {
      throw ApiError.badRequest(
        "Invalid room type slug"
      );
    }
  }

  if (
    Object.hasOwn(
      data,
      "capacity"
    )
  ) {
    const capacity =
      parseInteger(
        data.capacity,
        {
          min: 1,
          max: 20,
        }
      );

    if (capacity === null) {
      throw ApiError.badRequest(
        "Invalid room capacity"
      );
    }

    data.capacity = capacity;
  }

  if (
    Object.hasOwn(
      data,
      "roomSize"
    )
  ) {
    if (
      typeof data.roomSize !==
        "number" ||

      !Number.isFinite(
        data.roomSize
      ) ||

      data.roomSize < 1
    ) {
      throw ApiError.badRequest(
        "Invalid room size"
      );
    }
  }

  if (
    Object.hasOwn(
      data,
      "pricePerNight"
    ) &&

    !isValidAmount(
      data.pricePerNight
    )
  ) {
    throw ApiError.badRequest(
      "Invalid nightly price"
    );
  }

  for (
    const key of [
      "amenities",
      "images",
    ]
  ) {
    if (
      !Object.hasOwn(data, key)
    ) {
      continue;
    }

    if (
      !Array.isArray(data[key]) ||
      data[key].length > 50 ||
      !data[key].every(
        (value) =>
          isValidString(value, {
            min: 1,
            max:
              key === "images"
                ? 2000
                : 100,
          })
      )
    ) {
      throw ApiError.badRequest(
        `Invalid ${key}`
      );
    }

    data[key] = [
      ...new Set(
        data[key].map(
          (value) =>
            value.trim()
        )
      ),
    ];
  }

  for (
    const key of [
      "featured",
      "isActive",
      "hasBalcony",
    ]
  ) {
    if (
      Object.hasOwn(data, key) &&
      !isValidBoolean(data[key])
    ) {
      throw ApiError.badRequest(
        `Invalid ${key}`
      );
    }
  }

  if (
    Object.hasOwn(
      data,
      "displayOrder"
    )
  ) {
    const displayOrder =
      parseInteger(
        data.displayOrder,
        {
          min: 0,
          max: 10000,
        }
      );

    if (
      displayOrder === null
    ) {
      throw ApiError.badRequest(
        "Invalid display order"
      );
    }

    data.displayOrder =
      displayOrder;
  }

  return data;
};

// ---------------------------------------------------------
// PUBLIC ROOM TYPES
// ---------------------------------------------------------

export const getRoomTypes = async (
  req,
  res
) => {
  const roomTypes =
    await RoomType.find({
      isActive: true,
    }).sort({
      displayOrder: 1,
      pricePerNight: 1,
    });

  return res.status(200).json({
    success: true,
    count: roomTypes.length,
    data: roomTypes,
  });
};

// ---------------------------------------------------------
// ADMIN ROOM TYPE LIST
// ---------------------------------------------------------

export const getAdminRoomTypes = async (
  req,
  res
) => {
  const data =
    await RoomType.find()
      .sort({
        displayOrder: 1,
        pricePerNight: 1,
      });

  return res.status(200).json({
    success: true,
    count: data.length,
    data,
  });
};

// ---------------------------------------------------------
// GET ROOM TYPE BY ID OR SLUG
// ---------------------------------------------------------

export const getRoomTypeById = async (
  req,
  res
) => {
  const identifier =
    req.params.id;

  const filter = {
    isActive: true,
  };

  if (
    isValidObjectId(identifier)
  ) {
    filter._id = identifier;
  } else {
    if (
      typeof identifier !==
        "string" ||

      identifier.length > 100 ||

      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/
        .test(identifier)
    ) {
      throw ApiError.badRequest(
        "Invalid room type identifier"
      );
    }

    filter.slug = identifier;
  }

  const roomType =
    await RoomType.findOne(
      filter
    );

  if (!roomType) {
    throw ApiError.notFound(
      "Room type not found"
    );
  }

  return res.status(200).json({
    success: true,
    data: roomType,
  });
};

// ---------------------------------------------------------
// CREATE ROOM TYPE
// ---------------------------------------------------------

export const createRoomType = async (
  req,
  res
) => {
  const data =
    validateRoomTypeData(
      req.body
    );

  const roomType =
    await RoomType.create(data);

  return res.status(201).json({
    success: true,

    message:
      "Room type created successfully",

    data: roomType,
  });
};

// ---------------------------------------------------------
// UPDATE ROOM TYPE
// ---------------------------------------------------------

export const updateRoomType = async (
  req,
  res
) => {
  assertId(
    req.params.id,
    "room type ID"
  );

  const data =
    validateRoomTypeData(
      req.body,
      true
    );

  if (!Object.keys(data).length) {
    throw ApiError.badRequest(
      "No room type fields supplied"
    );
  }

  const roomType =
    await withInventoryTransaction(
      async (session) => {
        const existing =
          await lockRoomType(
            req.params.id,
            session
          );

        if (
          data.isActive === false
        ) {
          const booking =
            await Booking.exists({
              roomType:
                existing._id,

              ...activeFutureBookingFilter(),
            }).session(session);

          if (booking) {
            throw ApiError.conflict(
              "Room type has active or upcoming reservations"
            );
          }
        }

        if (
          data.capacity !==
            undefined &&

          data.capacity <
            existing.capacity
        ) {
          const booking =
            await Booking.exists({
              roomType:
                existing._id,

              ...activeFutureBookingFilter(),

              $expr: {
                $gt: [
                  {
                    $add: [
                      "$adults",
                      "$children",
                    ],
                  },
                  data.capacity,
                ],
              },
            }).session(session);

          if (booking) {
            throw ApiError.conflict(
              "New capacity is below an existing reservation's guest count"
            );
          }
        }

        Object.assign(
          existing,
          data
        );

        await existing.save({
          session,
        });

        return existing;
      }
    );

  return res.status(200).json({
    success: true,

    message:
      "Room type updated successfully",

    data: roomType,
  });
};

// ---------------------------------------------------------
// DEACTIVATE ROOM TYPE
// ---------------------------------------------------------

export const deleteRoomType = async (
  req,
  res
) => {
  assertId(
    req.params.id,
    "room type ID"
  );

  await withInventoryTransaction(
    async (session) => {
      const roomType =
        await lockRoomType(
          req.params.id,
          session
        );

      const booking =
        await Booking.exists({
          roomType:
            roomType._id,

          ...activeFutureBookingFilter(),
        }).session(session);

      if (booking) {
        throw ApiError.conflict(
          "Room type has active or upcoming reservations"
        );
      }

      roomType.isActive = false;

      await roomType.save({
        session,
      });
    }
  );

  return res.status(200).json({
    success: true,

    message:
      "Room type deactivated successfully",
  });
};

// ---------------------------------------------------------
// PUBLIC ACCOMMODATION AVAILABILITY
// ---------------------------------------------------------

export const checkRoomAvailability =
  async (req, res) => {
    const {
      checkIn,
      checkOut,
      adults,
      children = 0,
    } = req.query;

    const dates =
      validateStayDates(
        checkIn,
        checkOut
      );

    if (!dates.valid) {
      throw ApiError.badRequest(
        dates.message
      );
    }

    const adultCount =
      parseInteger(
        adults,
        { min: 1, max: 20 }
      );

    const childCount =
      parseInteger(
        children,
        { min: 0, max: 20 }
      );

    if (
      adultCount === null ||
      childCount === null
    ) {
      throw ApiError.badRequest(
        "Invalid guest count"
      );
    }

    const totalGuests =
      adultCount + childCount;

    const roomTypes =
      await RoomType.find({
        isActive: true,

        capacity: {
          $gte: totalGuests,
        },
      }).sort({
        pricePerNight: 1,
      });

    const data = [];

    for (const roomType of roomTypes) {
      const availableRooms =
        await getAvailableRooms(
          roomType._id,
          dates.checkInDate,
          dates.checkOutDate
        );

      if (
        availableRooms.length === 0
      ) {
        continue;
      }

      data.push({
        roomType: {
          _id: roomType._id,
          name: roomType.name,
          slug: roomType.slug,

          description:
            roomType.description,

          capacity:
            roomType.capacity,

          bedType:
            roomType.bedType,

          roomSize:
            roomType.roomSize,

          amenities:
            roomType.amenities,

          images:
            roomType.images,

          pricePerNight:
            roomType.pricePerNight,
        },

        availableRooms:
          availableRooms.length,

        totalNights:
          dates.totalNights,

        totalAmount:
          Math.round(
            roomType.pricePerNight *
              100
          ) *
          dates.totalNights /
          100,

        currency: "LKR",
      });
    }

    return res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  };

// ---------------------------------------------------------
// PHYSICAL ROOM DATA VALIDATION
// ---------------------------------------------------------

const validateRoomData = (
  body,
  partial = false
) => {
  const data =
    validateAllowedFields(
      body,
      ROOM_FIELDS
    );

  if (!partial) {
    for (
      const field of [
        "roomNumber",
        "roomType",
        "floor",
      ]
    ) {
      if (
        !Object.hasOwn(
          data,
          field
        )
      ) {
        throw ApiError.badRequest(
          `${field} is required`
        );
      }
    }
  }

  if (
    Object.hasOwn(
      data,
      "roomNumber"
    )
  ) {
    if (
      !isValidString(
        data.roomNumber,
        {
          min: 1,
          max: 20,
        }
      )
    ) {
      throw ApiError.badRequest(
        "Invalid room number"
      );
    }

    data.roomNumber =
      data.roomNumber.trim();
  }

  if (
    Object.hasOwn(
      data,
      "roomType"
    )
  ) {
    assertId(
      data.roomType,
      "room type ID"
    );
  }

  if (
    Object.hasOwn(
      data,
      "floor"
    )
  ) {
    const floor =
      parseInteger(
        data.floor,
        {
          min: 0,
          max: 100,
        }
      );

    if (floor === null) {
      throw ApiError.badRequest(
        "Invalid floor number"
      );
    }

    data.floor = floor;
  }

  if (
    Object.hasOwn(
      data,
      "status"
    ) &&

    !ROOM_STATUSES.includes(
      data.status
    )
  ) {
    throw ApiError.badRequest(
      "Invalid room status"
    );
  }

  for (
    const key of [
      "notes",
      "maintenanceReason",
    ]
  ) {
    if (
      !Object.hasOwn(data, key)
    ) {
      continue;
    }

    if (
      !isValidString(
        data[key],
        {
          max:
            key === "notes"
              ? 1000
              : 500,
        }
      )
    ) {
      throw ApiError.badRequest(
        `Invalid ${key}`
      );
    }

    data[key] =
      data[key].trim();
  }

  return data;
};

// ---------------------------------------------------------
// ADMIN ROOM LIST
// ---------------------------------------------------------

export const getRooms = async (
  req,
  res
) => {
  const filter = {};

  const {
    roomType,
    status,
    housekeepingStatus,
    floor,
    search,
  } = req.query;

  if (roomType !== undefined) {
    assertId(
      roomType,
      "room type ID"
    );

    filter.roomType = roomType;
  }

  if (status !== undefined) {
    if (
      !ROOM_STATUSES.includes(
        status
      )
    ) {
      throw ApiError.badRequest(
        "Invalid room status"
      );
    }

    filter.status = status;
  }

  if (
    housekeepingStatus !==
    undefined
  ) {
    if (
      !HOUSEKEEPING_STATUSES.includes(
        housekeepingStatus
      )
    ) {
      throw ApiError.badRequest(
        "Invalid housekeeping status"
      );
    }

    if (
      housekeepingStatus === "Clean"
    ) {
      filter.$or = [
        {
          housekeepingStatus:
            "Clean",
        },

        {
          housekeepingStatus: {
            $exists: false,
          },
        },
      ];
    } else {
      filter.housekeepingStatus =
        housekeepingStatus;
    }
  }

  if (floor !== undefined) {
    const floorNumber =
      parseInteger(floor, {
        min: 0,
        max: 100,
      });

    if (
      floorNumber === null
    ) {
      throw ApiError.badRequest(
        "Invalid floor"
      );
    }

    filter.floor = floorNumber;
  }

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

    filter.roomNumber =
      new RegExp(
        escapeRegex(search),
        "i"
      );
  }

  const result =
    await paginateModel({
      model: Room,
      filter,

      sort: {
        roomNumber: 1,
        _id: 1,
      },

      populate:
        ROOM_TYPE_POPULATE,

      pagination:
        getPagination(
          req.query,
          {
            defaultLimit: 50,
          }
        ),
    });

  const data = result.data.map(
    (room) => ({
      ...room,

      housekeepingStatus:
        room.housekeepingStatus ??
        "Clean",
    })
  );

  return res.status(200).json({
    success: true,
    count: data.length,
    data,

    pagination:
      result.pagination,
  });
};

// ---------------------------------------------------------
// GET PHYSICAL ROOM
// ---------------------------------------------------------

export const getRoomById = async (
  req,
  res
) => {
  assertId(
    req.params.id,
    "room ID"
  );

  const room =
    await Room.findById(
      req.params.id
    ).populate(
      ROOM_TYPE_POPULATE
    );

  if (!room) {
    throw ApiError.notFound(
      "Room not found"
    );
  }

  return res.status(200).json({
    success: true,
    data: room,
  });
};

// ---------------------------------------------------------
// CREATE PHYSICAL ROOM
// ---------------------------------------------------------

export const createRoom = async (
  req,
  res
) => {
  const data =
    validateRoomData(
      req.body
    );

  const room =
    await withInventoryTransaction(
      async (session) => {
        const roomType =
          await lockRoomType(
            data.roomType,
            session
          );

        if (!roomType.isActive) {
          throw ApiError.conflict(
            "Cannot add a room to an inactive room type"
          );
        }

        const [created] =
          await Room.create(
            [
              {
                ...data,

                housekeepingStatus:
                  "Clean",
              },
            ],
            { session }
          );

        return created;
      }
    );

  return res.status(201).json({
    success: true,

    message:
      "Room created successfully",

    data: room,
  });
};

// ---------------------------------------------------------
// UPDATE PHYSICAL ROOM
// ---------------------------------------------------------

export const updateRoom = async (
  req,
  res
) => {
  assertId(
    req.params.id,
    "room ID"
  );

  const data =
    validateRoomData(
      req.body,
      true
    );

  if (!Object.keys(data).length) {
    throw ApiError.badRequest(
      "No room fields supplied"
    );
  }

  const updated =
    await withInventoryTransaction(
      async (session) => {
        const room =
          await Room.findById(
            req.params.id
          ).session(session);

        if (!room) {
          throw ApiError.notFound(
            "Room not found"
          );
        }

        const nextRoomType =
          data.roomType ||
          room.roomType;

        await lockRoomTypes(
          [
            room.roomType,
            nextRoomType,
          ],
          session
        );

        const changingRoomType =
          String(nextRoomType) !==
          String(room.roomType);

        const removingAvailability =
          data.status !== undefined &&
          data.status !== "Available";

        if (
          changingRoomType ||
          removingAvailability
        ) {
          await assertRoomHasNoBookings(
            room._id,
            session
          );

          const unallocated =
            await Booking.exists({
              roomType:
                room.roomType,

              room: null,

              ...activeFutureBookingFilter(),
            }).session(session);

          if (unallocated) {
            throw ApiError.conflict(
              "Resolve unallocated reservations before reducing room inventory"
            );
          }
        }

        if (changingRoomType) {
          const type =
            await RoomType.findById(
              nextRoomType
            ).session(session);

          if (!type?.isActive) {
            throw ApiError.conflict(
              "New room type is inactive"
            );
          }
        }

        Object.assign(room, data);

        if (
          room.status === "Available"
        ) {
          room.maintenanceReason =
            "";
        }

        await room.save({
          session,
        });

        return room;
      }
    );

  return res.status(200).json({
    success: true,

    message:
      "Room updated successfully",

    data: updated,
  });
};

// ---------------------------------------------------------
// DEACTIVATE PHYSICAL ROOM
// ---------------------------------------------------------

export const deleteRoom = async (
  req,
  res
) => {
  req.body = {
    status: "Inactive",
  };

  return updateRoom(req, res);
};

// ---------------------------------------------------------
// HOUSEKEEPING STATUS MANAGEMENT
// ---------------------------------------------------------

export const updateHousekeepingStatus =
  async (req, res) => {
    assertId(
      req.params.id,
      "room ID"
    );

    const data =
      validateAllowedFields(
        req.body,
        ["housekeepingStatus"]
      );

    const status =
      data.housekeepingStatus;

    if (
      !HOUSEKEEPING_STATUSES.includes(
        status
      )
    ) {
      throw ApiError.badRequest(
        "Invalid housekeeping status"
      );
    }

    const room =
      await withInventoryTransaction(
        async (session) => {
          const existing =
            await Room.findById(
              req.params.id
            ).session(session);

          if (!existing) {
            throw ApiError.notFound(
              "Room not found"
            );
          }

          await lockRoomType(
            existing.roomType,
            session
          );

          const occupied =
            await Booking.exists({
              room: existing._id,
              status: "Checked In",
            }).session(session);

          if (occupied) {
            throw ApiError.conflict(
              "Cannot change turnover cleaning status for an occupied room"
            );
          }

          existing.housekeepingStatus =
            status;

          const taskStatuses = {
            Dirty: "Pending",

            Cleaning: "In Progress",

            "Inspection Required":
              "Inspection Required",

            Clean: "Completed",
          };

          if (status === "Clean") {
            existing.lastCleanedAt =
              new Date();

            await HousekeepingTask.updateMany(
              {
                room: existing._id,

                status: {
                  $in: [
                    "Pending",
                    "In Progress",
                    "Inspection Required",
                  ],
                },
              },

              {
                $set: {
                  status: "Completed",

                  completedAt:
                    new Date(),
                },
              },

              { session }
            );
          } else {
            const task =
              await HousekeepingTask.findOne({
                room: existing._id,

                status: {
                  $in: [
                    "Pending",
                    "In Progress",
                    "Inspection Required",
                  ],
                },
              })
                .sort({
                  createdAt: 1,
                })
                .session(session);

            if (task) {
              task.status =
                taskStatuses[status];

              if (
                status === "Cleaning" &&
                !task.startedAt
              ) {
                task.startedAt =
                  new Date();
              }

              await task.save({
                session,
              });
            } else {
              await HousekeepingTask.create(
                [
                  {
                    room: existing._id,

                    type:
                      "Routine Cleaning",

                    status:
                      taskStatuses[
                        status
                      ],

                    startedAt:
                      status === "Cleaning"
                        ? new Date()
                        : null,
                  },
                ],
                { session }
              );
            }
          }

          await existing.save({
            session,
          });

          return existing;
        }
      );

    return res.status(200).json({
      success: true,

      message:
        "Housekeeping status updated",

      data: room,
    });
  };

// ---------------------------------------------------------
// ROOM OPERATIONS SUMMARY
// ---------------------------------------------------------

export const getRoomSummary = async (
  req,
  res
) => {
  const [
    total,
    operational,
    maintenance,
    inactive,
    dirty,
    cleaning,
    inspectionRequired,
    occupied,
  ] = await Promise.all([
    Room.countDocuments(),

    Room.countDocuments({
      status: "Available",
    }),

    Room.countDocuments({
      status: "Maintenance",
    }),

    Room.countDocuments({
      status: "Inactive",
    }),

    Room.countDocuments({
      housekeepingStatus: "Dirty",
    }),

    Room.countDocuments({
      housekeepingStatus: "Cleaning",
    }),

    Room.countDocuments({
      housekeepingStatus:
        "Inspection Required",
    }),

    Booking.countDocuments({
      status: "Checked In",
    }),
  ]);

  return res.status(200).json({
    success: true,

    data: {
      totalRooms: total,

      operationalRooms:
        operational,

      maintenanceRooms:
        maintenance,

      inactiveRooms:
        inactive,

      occupiedRooms:
        occupied,

      dirtyRooms:
        dirty,

      cleaningRooms:
        cleaning,

      inspectionRequiredRooms:
        inspectionRequired,
    },
  });
};