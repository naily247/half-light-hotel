import express from "express";

import {
  createContactInquiry,
  getContactInquiries,
  getContactInquiryById,
  updateContactInquiry,
  deleteContactInquiry,
  restoreContactInquiry,
  getContactSummary,
} from "../controllers/contactInquiryController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

import {
  requireAdmin,
} from "../middleware/authorizeMiddleware.js";

const router = express.Router();

router.post(
  "/",
  createContactInquiry
);

router.use(
  protect,
  requireAdmin
);

router.get(
  "/",
  getContactInquiries
);

router.get(
  "/summary",
  getContactSummary
);

router.patch(
  "/:id/restore",
  restoreContactInquiry
);

router
  .route("/:id")
  .get(getContactInquiryById)
  .patch(updateContactInquiry)
  .delete(deleteContactInquiry);

export default router;