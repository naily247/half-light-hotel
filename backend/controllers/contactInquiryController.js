
import mongoose from "mongoose";
import ContactInquiry from "../models/ContactInquiry.js";

const VALID_STATUSES = ["New", "In Progress", "Resolved"];

const isValidId = (id) => mongoose.isValidObjectId(id);

const normalizeText = (value) =>
  typeof value === "string" ? value.trim() : "";

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// PUBLIC: Submit a contact inquiry
export const createContactInquiry = async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    if (
      !normalizeText(name) ||
      !normalizeText(email) ||
      !normalizeText(subject) ||
      !normalizeText(message)
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, email, subject and message are required",
      });
    }

    const inquiry = await ContactInquiry.create({
      name,
      email,
      phone: phone ?? "",
      subject,
      message,
    });

    return res.status(201).json({
      success: true,
      message: "Your message has been received successfully",
      data: {
        id: inquiry._id,
        status: inquiry.status,
        createdAt: inquiry.createdAt,
      },
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Create contact inquiry error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit your message",
    });
  }
};

// ADMIN: List inquiries with filters and pagination
export const getContactInquiries = async (req, res) => {
  try {
    const { status, search } = req.query;

    const page = Math.max(
      1,
      Number.parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10)
    );

    const filter = {};

    if (status && status !== "All") {
      if (!VALID_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid inquiry status",
        });
      }

      filter.status = status;
    }

    if (typeof search === "string" && search.trim()) {
      const pattern = escapeRegex(search.trim().slice(0, 100));

      filter.$or = [
        { name: { $regex: pattern, $options: "i" } },
        { email: { $regex: pattern, $options: "i" } },
        { subject: { $regex: pattern, $options: "i" } },
        { message: { $regex: pattern, $options: "i" } },
      ];
    }

    const [inquiries, total] = await Promise.all([
      ContactInquiry.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      ContactInquiry.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: inquiries,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get contact inquiries error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve contact inquiries",
    });
  }
};

// ADMIN: View one inquiry
export const getContactInquiryById = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid inquiry ID",
      });
    }

    const inquiry = await ContactInquiry.findById(req.params.id);

    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: "Contact inquiry not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: inquiry,
    });
  } catch (error) {
    console.error("Get contact inquiry error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve contact inquiry",
    });
  }
};

// ADMIN: Update status and internal notes
export const updateContactInquiry = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid inquiry ID",
      });
    }

    const { status, adminNotes } = req.body;

    if (status === undefined && adminNotes === undefined) {
      return res.status(400).json({
        success: false,
        message: "Provide a status or admin notes to update",
      });
    }

    if (
      status !== undefined &&
      !VALID_STATUSES.includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid inquiry status",
      });
    }

    if (
      adminNotes !== undefined &&
      typeof adminNotes !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Admin notes must be text",
      });
    }

    const inquiry = await ContactInquiry.findById(req.params.id);

    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: "Contact inquiry not found",
      });
    }

    if (status !== undefined) {
      inquiry.status = status;

      if (status === "Resolved") {
        inquiry.resolvedAt =
          inquiry.status === "Resolved" && inquiry.resolvedAt
            ? inquiry.resolvedAt
            : new Date();
      } else {
        inquiry.resolvedAt = null;
      }
    }

    if (adminNotes !== undefined) {
      inquiry.adminNotes = adminNotes;
    }

    await inquiry.save();

    return res.status(200).json({
      success: true,
      message: "Contact inquiry updated successfully",
      data: inquiry,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Update contact inquiry error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update contact inquiry",
    });
  }
};

// ADMIN: Delete an inquiry
export const deleteContactInquiry = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid inquiry ID",
      });
    }

    const inquiry = await ContactInquiry.findByIdAndDelete(
      req.params.id
    );

    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: "Contact inquiry not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Contact inquiry deleted successfully",
    });
  } catch (error) {
    console.error("Delete contact inquiry error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete contact inquiry",
    });
  }
};
