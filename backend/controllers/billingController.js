import Invoice, {
  INVOICE_STATUSES,
  INVOICE_SOURCE_TYPES,
} from "../models/Invoice.js";

import PaymentTransaction, {
  TRANSACTION_TYPES,
  PAYMENT_METHODS,
} from "../models/PaymentTransaction.js";

import ApiError from "../utils/ApiError.js";

import {
  requireId,
  readEnum,
  readString,
} from "../utils/serviceValidation.js";

import {
  escapeRegex,
} from "../utils/validation.js";

import {
  getPagination,
  paginateModel,
} from "../utils/pagination.js";

import {
  parseCalendarDate,
  addCalendarDays,
} from "../utils/hotelDateTime.js";

import {
  fromMinor,
} from "../utils/money.js";

import {
  withInventoryTransaction,
} from "../services/inventoryService.js";

import {
  presentInvoice,
  presentTransaction,
  createInvoiceRecord,
  addInvoiceCharge,
  removeInvoiceCharge,
  issueInvoiceRecord,
  voidInvoiceRecord,
  recordFinancialTransaction,
} from "../services/billingService.js";

// ---------------------------------------------------------
// HELPERS
// ---------------------------------------------------------

const HOTEL_OFFSET_MS =
  330 * 60 * 1000;

function readDateRange(query) {
  const {
    from,
    to,
  } = query;

  if (
    from === undefined &&
    to === undefined
  ) {
    return null;
  }

  const range = {};

  let startDate = null;

  let endDate = null;

  if (from !== undefined) {
    startDate = parseCalendarDate(from);

    if (!startDate) {
      throw ApiError.badRequest(
        "Invalid report start date"
      );
    }

    range.$gte = new Date(
      startDate.getTime() -
      HOTEL_OFFSET_MS
    );
  }

  if (to !== undefined) {
    endDate = parseCalendarDate(to);

    if (!endDate) {
      throw ApiError.badRequest(
        "Invalid report end date"
      );
    }

    range.$lt = new Date(
      addCalendarDays(
        endDate,
        1
      ).getTime() -
      HOTEL_OFFSET_MS
    );
  }

  if (
    startDate &&
    endDate &&
    endDate < startDate
  ) {
    throw ApiError.badRequest(
      "Report end date cannot precede its start date"
    );
  }

  return range;
}

function reportAmount(value = 0) {
  if (!Number.isSafeInteger(value)) {
    throw ApiError.internal(
      "Report monetary range exceeded"
    );
  }

  return fromMinor(value);
}

function sendInvoice(
  res,
  invoice,
  message,
  status = 200
) {
  return res.status(status).json({
    success: true,

    message,

    data: presentInvoice(invoice),
  });
}

// ---------------------------------------------------------
// CREATE INVOICE
// ---------------------------------------------------------

export const createInvoice =
  async (req, res) => {
    const result =
      await createInvoiceRecord(
        req.body,
        req.admin._id
      );

    return sendInvoice(
      res,

      result.invoice,

      result.created
        ? "Invoice created"
        : "Existing invoice retrieved",

      result.created ? 201 : 200
    );
  };

// ---------------------------------------------------------
// LIST INVOICES
// ---------------------------------------------------------

export const getInvoices =
  async (req, res) => {
    const filter = {};

    if (
      req.query.status !== undefined
    ) {
      filter.status = readEnum(
        req.query.status,
        INVOICE_STATUSES,
        "invoice status"
      );
    }

    if (
      req.query.sourceType !== undefined
    ) {
      filter.sourceType = readEnum(
        req.query.sourceType,
        INVOICE_SOURCE_TYPES,
        "invoice source"
      );
    }

    if (
      req.query.sourceId !== undefined
    ) {
      filter.sourceId = requireId(
        req.query.sourceId,
        "reservation ID"
      );
    }

    if (
      req.query.search !== undefined
    ) {
      const search = readString(
        req.query.search,
        "search",
        1,
        100
      );

      const regex = new RegExp(
        escapeRegex(search),
        "i"
      );

      filter.$or = [
        { reference: regex },
        { sourceReference: regex },
        { customerName: regex },
        { email: regex },
      ];
    }

    const range = readDateRange(
      req.query
    );

    if (range) {
      filter.createdAt = range;
    }

    if (
      req.query.settlementStatus !== undefined
    ) {
      const settlement = readEnum(
        req.query.settlementStatus,
        [
          "Unpaid",
          "Partially Paid",
          "Settled",
        ],
        "settlement status"
      );

      if (
        filter.status &&
        filter.status !== "Issued"
      ) {
        throw ApiError.badRequest(
          "Settlement filtering requires issued invoices"
        );
      }

      filter.status = "Issued";

      const netPaid = {
        $subtract: [
          "$paidMinor",
          "$refundedMinor",
        ],
      };

      const payable = {
        $subtract: [
          "$totalMinor",
          "$creditedMinor",
        ],
      };

      if (settlement === "Settled") {
        filter.$expr = {
          $eq: [
            netPaid,
            payable,
          ],
        };
      } else if (
        settlement === "Partially Paid"
      ) {
        filter.$expr = {
          $and: [
            {
              $gt: [
                netPaid,
                0,
              ],
            },
            {
              $lt: [
                netPaid,
                payable,
              ],
            },
          ],
        };
      } else {
        filter.$expr = {
          $and: [
            {
              $eq: [
                netPaid,
                0,
              ],
            },
            {
              $gt: [
                payable,
                0,
              ],
            },
          ],
        };
      }
    }

    const result = await paginateModel({
      model: Invoice,

      filter,

      pagination:
        getPagination(req.query),
    });

    return res.json({
      success: true,

      count: result.data.length,

      data:
        result.data.map(
          presentInvoice
        ),

      pagination:
        result.pagination,
    });
  };

// ---------------------------------------------------------
// GET SINGLE INVOICE
// ---------------------------------------------------------

export const getInvoiceById =
  async (req, res) => {
    requireId(req.params.id);

    const invoice =
      await Invoice.findById(
        req.params.id
      );

    if (!invoice) {
      throw ApiError.notFound(
        "Invoice not found"
      );
    }

    return sendInvoice(
      res,
      invoice,
      "Invoice retrieved"
    );
  };

// ---------------------------------------------------------
// ADD INVOICE CHARGE
// ---------------------------------------------------------

export const addCharge =
  async (req, res) => {
    const invoice =
      await addInvoiceCharge(
        req.params.id,
        req.body,
        req.admin._id
      );

    return sendInvoice(
      res,
      invoice,
      "Additional charge recorded"
    );
  };

// ---------------------------------------------------------
// REMOVE INVOICE CHARGE
// ---------------------------------------------------------

export const removeCharge =
  async (req, res) => {
    const invoice =
      await removeInvoiceCharge(
        req.params.id,
        req.params.itemId
      );

    return sendInvoice(
      res,
      invoice,
      "Draft charge removed"
    );
  };

// ---------------------------------------------------------
// ISSUE INVOICE
// ---------------------------------------------------------

export const issueInvoice =
  async (req, res) => {
    const invoice =
      await issueInvoiceRecord(
        req.params.id,
        req.body,
        req.admin._id
      );

    return sendInvoice(
      res,
      invoice,
      "Invoice issued"
    );
  };

// ---------------------------------------------------------
// VOID INVOICE
// ---------------------------------------------------------

export const voidInvoice =
  async (req, res) => {
    const invoice =
      await voidInvoiceRecord(
        req.params.id,
        req.body,
        req.admin._id
      );

    return sendInvoice(
      res,
      invoice,
      "Invoice voided"
    );
  };

// ---------------------------------------------------------
// PAYMENTS / REFUNDS / CREDITS
// ---------------------------------------------------------

function transactionHandler(type) {
  return async (req, res) => {
    const result =
      await recordFinancialTransaction({
        invoiceId: req.params.id,

        type,

        body: req.body,

        adminId: req.admin._id,
      });

    return res
      .status(
        result.replayed ? 200 : 201
      )
      .json({
        success: true,

        message:
          result.replayed
            ? "Existing transaction retrieved"
            : `${type} recorded successfully`,

        data: {
          invoice:
            presentInvoice(
              result.invoice
            ),

          transaction:
            presentTransaction(
              result.transaction
            ),

          replayed:
            result.replayed,
        },
      });
  };
}

export const recordPayment =
  transactionHandler("Payment");

export const recordRefund =
  transactionHandler("Refund");

export const recordCredit =
  transactionHandler("Credit");

// ---------------------------------------------------------
// TRANSACTION HISTORY
// ---------------------------------------------------------

export const getTransactions =
  async (req, res) => {
    const filter = {};

    if (
      req.query.invoice !== undefined
    ) {
      filter.invoice = requireId(
        req.query.invoice,
        "invoice ID"
      );
    }

    if (
      req.query.type !== undefined
    ) {
      filter.type = readEnum(
        req.query.type,
        TRANSACTION_TYPES,
        "transaction type"
      );
    }

    if (
      req.query.method !== undefined
    ) {
      filter.method = readEnum(
        req.query.method,
        PAYMENT_METHODS,
        "payment method"
      );
    }

    const range = readDateRange(
      req.query
    );

    if (range) {
      filter.createdAt = range;
    }

    const result = await paginateModel({
      model: PaymentTransaction,

      filter,

      populate: {
        path: "invoice",

        select:
          "reference sourceReference customerName currency",
      },

      pagination:
        getPagination(req.query),
    });

    return res.json({
      success: true,

      count: result.data.length,

      data:
        result.data.map(
          presentTransaction
        ),

      pagination:
        result.pagination,
    });
  };

// ---------------------------------------------------------
// SINGLE TRANSACTION
// ---------------------------------------------------------

export const getTransactionById =
  async (req, res) => {
    requireId(req.params.id);

    const transaction =
      await PaymentTransaction.findById(
        req.params.id
      ).populate(
        "invoice",
        "reference sourceReference customerName currency"
      );

    if (!transaction) {
      throw ApiError.notFound(
        "Financial transaction not found"
      );
    }

    return res.json({
      success: true,

      data:
        presentTransaction(
          transaction
        ),
    });
  };

// ---------------------------------------------------------
// FINANCIAL SUMMARY
// ---------------------------------------------------------

export const getBillingSummary =
  async (req, res) => {
    const range = readDateRange(
      req.query
    );

    const data =
      await withInventoryTransaction(
        async (session) => {
          const invoiceGroups =
            await Invoice.aggregate([
              {
                $group: {
                  _id: "$status",

                  count: {
                    $sum: 1,
                  },

                  totalMinor: {
                    $sum: "$totalMinor",
                  },

                  creditedMinor: {
                    $sum: "$creditedMinor",
                  },

                  paidMinor: {
                    $sum: "$paidMinor",
                  },

                  refundedMinor: {
                    $sum: "$refundedMinor",
                  },

                  outstandingMinor: {
                    $sum: {
                      $subtract: [
                        {
                          $subtract: [
                            "$totalMinor",
                            "$creditedMinor",
                          ],
                        },
                        {
                          $subtract: [
                            "$paidMinor",
                            "$refundedMinor",
                          ],
                        },
                      ],
                    },
                  },
                },
              },
            ]).session(session);

          const transactionGroups =
            await PaymentTransaction.aggregate([
              {
                $match: range
                  ? { createdAt: range }
                  : {},
              },
              {
                $group: {
                  _id: "$type",

                  count: {
                    $sum: 1,
                  },

                  amountMinor: {
                    $sum: "$amountMinor",
                  },
                },
              },
            ]).session(session);

          const invoices =
            Object.fromEntries(
              invoiceGroups.map(
                (item) => [
                  item._id,
                  item,
                ]
              )
            );

          const transactions =
            Object.fromEntries(
              transactionGroups.map(
                (item) => [
                  item._id,
                  item,
                ]
              )
            );

          const issued =
            invoices.Issued ?? {};

          const collectedMinor =
            transactions.Payment
              ?.amountMinor ?? 0;

          const refundedMinor =
            transactions.Refund
              ?.amountMinor ?? 0;

          const creditedMinor =
            transactions.Credit
              ?.amountMinor ?? 0;

          return {
            currency: "LKR",

            invoiceSnapshot: {
              draftCount:
                invoices.Draft?.count ?? 0,

              issuedCount:
                issued.count ?? 0,

              voidCount:
                invoices.Void?.count ?? 0,

              draftTotal:
                reportAmount(
                  invoices.Draft?.totalMinor
                ),

              issuedTotal:
                reportAmount(
                  issued.totalMinor
                ),

              issuedCredits:
                reportAmount(
                  issued.creditedMinor
                ),

              adjustedIssuedTotal:
                reportAmount(
                  (issued.totalMinor ?? 0) -
                  (issued.creditedMinor ?? 0)
                ),

              netPaidOnIssuedInvoices:
                reportAmount(
                  (issued.paidMinor ?? 0) -
                  (issued.refundedMinor ?? 0)
                ),

              outstandingBalance:
                reportAmount(
                  issued.outstandingMinor
                ),
            },

            transactionPeriod: {
              from:
                req.query.from ?? null,

              to:
                req.query.to ?? null,

              collectedAmount:
                reportAmount(
                  collectedMinor
                ),

              refundedAmount:
                reportAmount(
                  refundedMinor
                ),

              netCollections:
                reportAmount(
                  collectedMinor -
                  refundedMinor
                ),

              creditedAmount:
                reportAmount(
                  creditedMinor
                ),

              paymentCount:
                transactions.Payment?.count ?? 0,

              refundCount:
                transactions.Refund?.count ?? 0,

              creditCount:
                transactions.Credit?.count ?? 0,
            },

            onlinePaymentEnabled: false,
          };
        }
      );

    return res.json({
      success: true,

      data,
    });
  };