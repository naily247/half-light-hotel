import ContactInquiry, {
  CONTACT_CATEGORIES,
} from "../models/ContactInquiry.js";

import ApiError from "../utils/ApiError.js";

import {
  isValidEmail,
  isValidPhone,
  normalizeEmail,
  normalizePhone,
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
  readEnum,
  readBooleanQuery,
} from "../utils/serviceValidation.js";

const STATUSES = [
  "New",
  "In Progress",
  "Resolved",
];

export const createContactInquiry =
  async (req, res) => {
    const input = readBody(req.body, [
      "name",
      "email",
      "phone",
      "subject",
      "message",
      "category",
    ]);

    const name = readString(
      input.name,
      "name",
      1,
      100
    );

    if (!isValidEmail(input.email)) {
      throw ApiError.badRequest(
        "A valid email address is required"
      );
    }

    let phone = "";

    if (
      input.phone !== undefined &&
      input.phone !== null &&
      input.phone !== ""
    ) {
      if (!isValidPhone(input.phone)) {
        throw ApiError.badRequest(
          "Invalid phone number"
        );
      }

      phone = normalizePhone(
        input.phone
      );
    }

    const inquiry =
      await ContactInquiry.create({
        name,

        email:
          normalizeEmail(input.email),

        phone,

        subject: readString(
          input.subject,
          "subject",
          1,
          150
        ),

        message: readString(
          input.message,
          "message",
          1,
          3000
        ),

        category: readEnum(
          input.category ?? "General",
          CONTACT_CATEGORIES,
          "inquiry category"
        ),
      });

    res.status(201).json({
      success: true,

      message:
        "Your message has been received successfully",

      data: {
        id: inquiry._id,
        status: inquiry.status,
        createdAt: inquiry.createdAt,
      },
    });
  };

export const getContactInquiries =
  async (req, res) => {
    const filter = {
      archivedAt: null,
    };

    const {
      status,
      search,
      category,
      archived,
    } = req.query;

    if (
      status !== undefined &&
      status !== "All"
    ) {
      filter.status = readEnum(
        status,
        STATUSES,
        "inquiry status"
      );
    }

    if (category !== undefined) {
      readEnum(
        category,
        CONTACT_CATEGORIES,
        "inquiry category"
      );

      if (category === "General") {
        filter.$and = [
          {
            $or: [
              { category: "General" },
              { category: null },
            ],
          },
        ];
      } else {
        filter.category = category;
      }
    }

    if (archived !== undefined) {
      const value = readBooleanQuery(
        archived,
        "archive filter"
      );

      if (value) {
        filter.archivedAt = {
          $ne: null,
        };
      }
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
        { email: regex },
        { subject: regex },
        { message: regex },
      ];
    }

    const result = await paginateModel({
      model: ContactInquiry,
      filter,

      pagination:
        getPagination(req.query, {
          defaultLimit: 10,
        }),
    });

    res.set("Cache-Control", "no-store");

    res.json({
      success: true,

      data: result.data.map(
        (item) => ({
          ...item,

          category:
            item.category ?? "General",

          assignedTo:
            item.assignedTo ?? "",
        })
      ),

      pagination:
        result.pagination,
    });
  };

export const getContactInquiryById =
  async (req, res) => {
    requireId(req.params.id);

    const data =
      await ContactInquiry.findById(
        req.params.id
      );

    if (!data) {
      throw ApiError.notFound(
        "Contact inquiry not found"
      );
    }

    res.set("Cache-Control", "no-store");

    res.json({
      success: true,
      data,
    });
  };

export const updateContactInquiry =
  async (req, res) => {
    requireId(req.params.id);

    const input = readBody(req.body, [
      "status",
      "adminNotes",
      "assignedTo",
      "category",
    ]);

    if (!Object.keys(input).length) {
      throw ApiError.badRequest(
        "No inquiry changes supplied"
      );
    }

    const inquiry =
      await ContactInquiry.findOne({
        _id: req.params.id,
        archivedAt: null,
      });

    if (!inquiry) {
      throw ApiError.notFound(
        "Active contact inquiry not found"
      );
    }

    if (input.status !== undefined) {
      const status = readEnum(
        input.status,
        STATUSES,
        "inquiry status"
      );

      if (
        status !== inquiry.status
      ) {
        inquiry.status = status;

        inquiry.resolvedAt =
          status === "Resolved"
            ? new Date()
            : null;
      }
    }

    if (
      input.adminNotes !== undefined
    ) {
      inquiry.adminNotes =
        readString(
          input.adminNotes,
          "administrator notes",
          0,
          2000
        );
    }

    if (
      input.assignedTo !== undefined
    ) {
      inquiry.assignedTo =
        readString(
          input.assignedTo,
          "staff assignment",
          0,
          100
        );
    }

    if (input.category !== undefined) {
      inquiry.category = readEnum(
        input.category,
        CONTACT_CATEGORIES,
        "inquiry category"
      );
    }

    await inquiry.save();

    res.json({
      success: true,
      message: "Contact inquiry updated",
      data: inquiry,
    });
  };

export const deleteContactInquiry =
  async (req, res) => {
    requireId(req.params.id);

    const inquiry =
      await ContactInquiry.findOneAndUpdate(
        {
          _id: req.params.id,
          archivedAt: null,
          status: "Resolved",
        },
        {
          $set: {
            archivedAt: new Date(),
          },
          $inc: { __v: 1 },
        },
        {
          returnDocument: "after",
        }
      );

    if (!inquiry) {
      throw ApiError.conflict(
        "Only active, resolved inquiries can be archived"
      );
    }

    res.json({
      success: true,
      message: "Contact inquiry archived",
    });
  };

export const restoreContactInquiry =
  async (req, res) => {
    requireId(req.params.id);

    const data =
      await ContactInquiry.findOneAndUpdate(
        {
          _id: req.params.id,

          archivedAt: {
            $ne: null,
          },
        },
        {
          $set: {
            archivedAt: null,
          },

          $inc: { __v: 1 },
        },
        {
          returnDocument: "after",
        }
      );

    if (!data) {
      throw ApiError.notFound(
        "Archived inquiry not found"
      );
    }

    res.json({
      success: true,
      message: "Contact inquiry restored",
      data,
    });
  };

export const getContactSummary =
  async (req, res) => {
    const [
      grouped,
      archived,
    ] = await Promise.all([
      ContactInquiry.aggregate([
        {
          $match: {
            archivedAt: null,
          },
        },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),

      ContactInquiry.countDocuments({
        archivedAt: {
          $ne: null,
        },
      }),
    ]);

    const statusCounts =
      Object.fromEntries(
        STATUSES.map(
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
        archived,
      },
    });
  };