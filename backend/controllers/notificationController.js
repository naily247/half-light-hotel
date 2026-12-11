import Notification, {
  NOTIFICATION_STATUSES,
  NOTIFICATION_CHANNELS,
} from "../models/Notification.js";

import ApiError from "../utils/ApiError.js";

import {
  isValidEmail,
  isValidPhone,
  normalizeEmail,
  normalizePhone,
} from "../utils/validation.js";

import {
  readBody,
  readEnum,
  readString,
  requireId,
} from "../utils/serviceValidation.js";

import {
  getPagination,
  paginateModel,
} from "../utils/pagination.js";

export const createNotification =
  async (req, res) => {
    const input = readBody(req.body, [
      "channel",
      "recipient",
      "subject",
      "message",
      "relatedType",
      "relatedId",
    ]);

    const channel = readEnum(
      input.channel,
      NOTIFICATION_CHANNELS,
      "notification channel"
    );

    let recipient;

    if (channel === "Email") {
      if (!isValidEmail(input.recipient)) {
        throw ApiError.badRequest(
          "Invalid email recipient"
        );
      }

      recipient =
        normalizeEmail(input.recipient);
    } else {
      if (!isValidPhone(input.recipient)) {
        throw ApiError.badRequest(
          "Invalid SMS recipient"
        );
      }

      recipient =
        normalizePhone(input.recipient);
    }

    const relatedType = readEnum(
      input.relatedType ?? "Other",
      [
        "EventInquiry",
        "EventQuotation",
        "EventBooking",
        "ContactInquiry",
        "Booking",
        "DiningReservation",
        "ServiceRequest",
        "Other",
      ],
      "related record type"
    );

    const relatedId =
      input.relatedId == null
        ? null
        : requireId(
            input.relatedId,
            "related record ID"
          );

    const data =
      await Notification.create({
        channel,
        recipient,

        subject: readString(
          input.subject ?? "",
          "subject",
          channel === "Email" ? 1 : 0,
          200
        ),

        message: readString(
          input.message,
          "notification message",
          1,
          5000
        ),

        relatedType,
        relatedId,

        createdBy: req.admin._id,
        status: "Pending",
      });

    res.status(201).json({
      success: true,

      message:
        "Notification queued; delivery provider is not configured",

      data,
    });
  };

export const getNotifications =
  async (req, res) => {
    const filter = {};

    if (req.query.status !== undefined) {
      filter.status = readEnum(
        req.query.status,
        NOTIFICATION_STATUSES,
        "notification status"
      );
    }

    if (req.query.channel !== undefined) {
      filter.channel = readEnum(
        req.query.channel,
        NOTIFICATION_CHANNELS,
        "notification channel"
      );
    }

    const result = await paginateModel({
      model: Notification,
      filter,

      pagination:
        getPagination(req.query),
    });

    res.set("Cache-Control", "no-store");

    res.json({
      success: true,
      count: result.data.length,
      ...result,
    });
  };

export const getNotificationById =
  async (req, res) => {
    requireId(req.params.id);

    const data =
      await Notification.findById(
        req.params.id
      );

    if (!data) {
      throw ApiError.notFound(
        "Notification not found"
      );
    }

    res.set("Cache-Control", "no-store");

    res.json({
      success: true,
      data,
    });
  };

export const cancelNotification =
  async (req, res) => {
    requireId(req.params.id);

    const data =
      await Notification.findOneAndUpdate(
        {
          _id: req.params.id,

          status: {
            $in: ["Pending", "Failed"],
          },
        },
        {
          $set: {
            status: "Cancelled",
          },
          $inc: {
            __v: 1,
          },
        },
        {
          returnDocument: "after",
          runValidators: true,
        }
      );

    if (!data) {
      throw ApiError.conflict(
        "Notification cannot be cancelled"
      );
    }

    res.json({
      success: true,
      message: "Notification cancelled",
      data,
    });
  };

export const retryNotification =
  async (req, res) => {
    requireId(req.params.id);

    const data =
      await Notification.findOneAndUpdate(
        {
          _id: req.params.id,
          status: "Failed",
        },
        {
          $set: {
            status: "Pending",
          },

          $inc: {
            __v: 1,
          },
        },
        {
          returnDocument: "after",
          runValidators: true,
        }
      );

    if (!data) {
      throw ApiError.conflict(
        "Only failed notifications can be requeued"
      );
    }

    res.json({
      success: true,

      message:
        "Notification requeued; delivery provider is not configured",

      data,
    });
  };

export const getNotificationSummary =
  async (req, res) => {
    const grouped =
      await Notification.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]);

    const statusCounts =
      Object.fromEntries(
        NOTIFICATION_STATUSES.map(
          (status) => [status, 0]
        )
      );

    for (const item of grouped) {
      statusCounts[item._id] =
        item.count;
    }

    res.json({
      success: true,

      data: {
        statusCounts,
        deliveryConfigured: false,
      },
    });
  };