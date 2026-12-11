import express from "express";

import {
  createInvoice,
  getInvoices,
  getInvoiceById,
  addCharge,
  removeCharge,
  issueInvoice,
  voidInvoice,
  recordPayment,
  recordRefund,
  recordCredit,
  getTransactions,
  getTransactionById,
  getBillingSummary,
} from "../controllers/billingController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

import {
  requireAdmin,
} from "../middleware/authorizeMiddleware.js";

const router = express.Router();

// ---------------------------------------------------------
// ADMIN AUTHENTICATION AND AUTHORIZATION
// ---------------------------------------------------------

router.use(
  protect,
  requireAdmin
);

// Prevent sensitive financial responses from being cached.
router.use((req, res, next) => {
  res.set("Cache-Control", "no-store");

  next();
});

// ---------------------------------------------------------
// FINANCIAL SUMMARY
// ---------------------------------------------------------

router.get(
  "/summary",
  getBillingSummary
);

// ---------------------------------------------------------
// INVOICES
// ---------------------------------------------------------

router
  .route("/invoices")
  .get(getInvoices)
  .post(createInvoice);

router.get(
  "/invoices/:id",
  getInvoiceById
);

// ---------------------------------------------------------
// INVOICE ITEMS
// ---------------------------------------------------------

router.post(
  "/invoices/:id/items",
  addCharge
);

router.delete(
  "/invoices/:id/items/:itemId",
  removeCharge
);

// ---------------------------------------------------------
// INVOICE LIFECYCLE
// ---------------------------------------------------------

router.patch(
  "/invoices/:id/issue",
  issueInvoice
);

router.patch(
  "/invoices/:id/void",
  voidInvoice
);

// ---------------------------------------------------------
// PAYMENTS
// ---------------------------------------------------------

router.post(
  "/invoices/:id/payments",
  recordPayment
);

// ---------------------------------------------------------
// REFUNDS
// ---------------------------------------------------------

router.post(
  "/invoices/:id/refunds",
  recordRefund
);

// ---------------------------------------------------------
// FINANCIAL CREDITS
// ---------------------------------------------------------

router.post(
  "/invoices/:id/credits",
  recordCredit
);

// ---------------------------------------------------------
// TRANSACTION HISTORY
// ---------------------------------------------------------

router.get(
  "/transactions",
  getTransactions
);

router.get(
  "/transactions/:id",
  getTransactionById
);

export default router;