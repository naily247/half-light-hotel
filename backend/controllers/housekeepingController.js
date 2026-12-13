import Room from "../models/Room.js";
import Booking from "../models/Booking.js";

import HousekeepingTask, {
  HOUSEKEEPING_TASK_STATUSES,
} from "../models/HousekeepingTask.js";

import ApiError from "../utils/ApiError.js";

import {
  isPlainObject,
  isValidObjectId,
  isValidString,
} from "../utils/validation.js";

import {
  getPagination,
  paginateModel,
} from "../utils/pagination.js";

import {
  withInventoryTransaction,
  lockRoomType,
} from "../services/inventoryService.js";

const TASK_PRIORITIES = [
  "Low",
  "Normal",
  "High",
  "Urgent",
];

const TASK_TYPES = [
  "Routine Cleaning",
  "Deep Cleaning",
  "Inspection",
];

const OPEN_STATUSES = [
  "Pending",
  "In Progress",
  "Inspection Required",
];

const TASK_POPULATE = [
  {
    path: "room",
    select:
      "roomNumber floor status housekeepingStatus",
  },
  {
    path: "booking",
    select:
      "bookingReference checkIn checkOut status",
  },
];

const assertId = (id, label) => {
  if (
    typeof id !== "string" ||
    !isValidObjectId(id)
  ) {
    throw ApiError.badRequest(
      `Invalid ${label}`
    );
  }
};

const assertBody = (
  body,
  allowed
) => {
  if (!isPlainObject(body)) {
    throw ApiError.badRequest(
      "Invalid request body"
    );
  }

  const unexpected = Object.keys(
    body
  ).filter(
    (key) => !allowed.includes(key)
  );

  if (unexpected.length) {
    throw ApiError.badRequest(
      `Unexpected fields: ${unexpected.join(", ")}`
    );
  }
};

// ---------------------------------------------------------
// HOUSEKEEPING TASK LIST
// ---------------------------------------------------------

export const getHousekeepingTasks =
  async (req, res) => {
    const filter = {};

    const {
      room,
      status,
      priority,
      assignedTo,
    } = req.query;

    if (room !== undefined) {
      assertId(room, "room ID");
      filter.room = room;
    }

    if (status !== undefined) {
      if (
        !HOUSEKEEPING_TASK_STATUSES
          .includes(status)
      ) {
        throw ApiError.badRequest(
          "Invalid task status"
        );
      }

      filter.status = status;
    }

    if (priority !== undefined) {
      if (
        !TASK_PRIORITIES.includes(
          priority
        )
      ) {
        throw ApiError.badRequest(
          "Invalid task priority"
        );
      }

      filter.priority = priority;
    }

    if (assignedTo !== undefined) {
      if (
        !isValidString(assignedTo, {
          max: 100,
        })
      ) {
        throw ApiError.badRequest(
          "Invalid staff assignment"
        );
      }

      filter.assignedTo =
        assignedTo.trim();
    }

    const result = await paginateModel({
      model: HousekeepingTask,
      filter,

      populate: TASK_POPULATE,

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
// GET ONE TASK
// ---------------------------------------------------------

export const getHousekeepingTask =
  async (req, res) => {
    assertId(req.params.id, "task ID");

    const task =
      await HousekeepingTask
        .findById(req.params.id)
        .populate(TASK_POPULATE);

    if (!task) {
      throw ApiError.notFound(
        "Housekeeping task not found"
      );
    }

    return res.status(200).json({
      success: true,
      data: task,
    });
  };

// ---------------------------------------------------------
// CREATE MANUAL CLEANING TASK
// ---------------------------------------------------------

export const createHousekeepingTask =
  async (req, res) => {
    assertBody(req.body, [
      "room",
      "type",
      "priority",
      "assignedTo",
      "notes",
    ]);

    const {
      room: roomId,
      type = "Routine Cleaning",
      priority = "Normal",
      assignedTo = "",
      notes = "",
    } = req.body;

    assertId(roomId, "room ID");

    if (!TASK_TYPES.includes(type)) {
      throw ApiError.badRequest(
        "Invalid task type"
      );
    }

    if (
      !TASK_PRIORITIES.includes(priority)
    ) {
      throw ApiError.badRequest(
        "Invalid task priority"
      );
    }

    if (
      !isValidString(assignedTo, {
        max: 100,
      }) ||
      !isValidString(notes, {
        max: 1000,
      })
    ) {
      throw ApiError.badRequest(
        "Invalid assignment or notes"
      );
    }

    const task =
      await withInventoryTransaction(
        async (session) => {
          const room = await Room.findById(
            roomId
          ).session(session);

          if (!room) {
            throw ApiError.notFound(
              "Room not found"
            );
          }

          await lockRoomType(
            room.roomType,
            session
          );

          if (room.status === "Inactive") {
            throw ApiError.conflict(
              "Cannot create a cleaning task for an inactive room"
            );
          }

          const occupied =
            await Booking.exists({
              room: room._id,
              status: "Checked In",
            }).session(session);

          if (occupied) {
            throw ApiError.conflict(
              "Room is currently occupied"
            );
          }

          const existing =
            await HousekeepingTask.exists({
              room: room._id,
              status: {
                $in: OPEN_STATUSES,
              },
            }).session(session);

          if (existing) {
            throw ApiError.conflict(
              "Room already has an open housekeeping task"
            );
          }

          const taskStatus =
            type === "Inspection"
              ? "Inspection Required"
              : "Pending";

          room.housekeepingStatus =
            type === "Inspection"
              ? "Inspection Required"
              : "Dirty";

          await room.save({
            session,
          });

          const [created] =
            await HousekeepingTask.create(
              [
                {
                  room: room._id,
                  type,
                  status: taskStatus,
                  priority,
                  assignedTo:
                    assignedTo.trim(),
                  notes: notes.trim(),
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
        "Housekeeping task created",

      data: task,
    });
  };

// ---------------------------------------------------------
// ASSIGN TASK / UPDATE METADATA
// ---------------------------------------------------------

export const updateHousekeepingTask =
  async (req, res) => {
    assertId(req.params.id, "task ID");

    assertBody(req.body, [
      "priority",
      "assignedTo",
      "notes",
    ]);

    const data = {};

    const {
      priority,
      assignedTo,
      notes,
    } = req.body;

    if (priority !== undefined) {
      if (
        !TASK_PRIORITIES.includes(
          priority
        )
      ) {
        throw ApiError.badRequest(
          "Invalid priority"
        );
      }

      data.priority = priority;
    }

    if (assignedTo !== undefined) {
      if (
        !isValidString(assignedTo, {
          max: 100,
        })
      ) {
        throw ApiError.badRequest(
          "Invalid staff assignment"
        );
      }

      data.assignedTo =
        assignedTo.trim();
    }

    if (notes !== undefined) {
      if (
        !isValidString(notes, {
          max: 1000,
        })
      ) {
        throw ApiError.badRequest(
          "Invalid notes"
        );
      }

      data.notes = notes.trim();
    }

    if (!Object.keys(data).length) {
      throw ApiError.badRequest(
        "No task fields supplied"
      );
    }

    const task =
      await HousekeepingTask
        .findOneAndUpdate(
          {
            _id: req.params.id,

            status: {
              $in: OPEN_STATUSES,
            },
          },
          {
            $set: data,

            $inc: {
              __v: 1,
            },
          },
          {
            returnDocument: "after",
            runValidators: true,
          }
        )
        .populate(TASK_POPULATE);

    if (!task) {
      throw ApiError.notFound(
        "Open housekeeping task not found"
      );
    }

    return res.status(200).json({
      success: true,

      message:
        "Housekeeping task updated",

      data: task,
    });
  };

// ---------------------------------------------------------
// HOUSEKEEPING SUMMARY
// ---------------------------------------------------------

export const getHousekeepingSummary =
  async (req, res) => {
    const [
      groupedTasks,
      urgentTasks,
      dirtyRooms,
      cleaningRooms,
      inspectionRooms,
    ] = await Promise.all([
      HousekeepingTask.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),

      HousekeepingTask.countDocuments({
        priority: "Urgent",

        status: {
          $in: OPEN_STATUSES,
        },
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
    ]);

    const statusCounts =
      Object.fromEntries(
        HOUSEKEEPING_TASK_STATUSES.map(
          (status) => [status, 0]
        )
      );

    for (const item of groupedTasks) {
      statusCounts[item._id] =
        item.count;
    }

    return res.status(200).json({
      success: true,

      data: {
        statusCounts,
        urgentTasks,
        dirtyRooms,
        cleaningRooms,
        inspectionRooms,
      },
    });
  };