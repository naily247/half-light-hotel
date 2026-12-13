import { randomUUID, createHash } from "node:crypto";

import Invoice, {
  INVOICE_SOURCE_TYPES,
  INVOICE_ITEM_TYPES,
} from "../models/Invoice.js";

import PaymentTransaction, {
  PAYMENT_METHODS,
  PAYMENT_PURPOSES,
} from "../models/PaymentTransaction.js";

import Booking from "../models/Booking.js";
import EventBooking from "../models/EventBooking.js";
import EventQuotation from "../models/EventQuotation.js";
import ServiceRequest from "../models/ServiceRequest.js";

import ApiError from "../utils/ApiError.js";

import {
  readBody,
  requireId,
  readString,
  readInteger,
  readEnum,
} from "../utils/serviceValidation.js";

import {
  toMinor,
  fromMinor,
  assertMinor,
  multiplyMinor,
  sumMinor,
} from "../utils/money.js";

import {
  parseCalendarDate,
  getHotelTodayUTC,
} from "../utils/hotelDateTime.js";

import {
  withInventoryTransaction,
} from "./inventoryService.js";

// ---------------------------------------------------------
// CONFIGURATION
// ---------------------------------------------------------

const SOURCE_MODELS = {
  Booking,
  EventBooking,
};

const BILLABLE_STATUSES = {
  Booking: [
    "Confirmed",
    "Checked In",
    "Checked Out",
  ],

  EventBooking: [
    "Confirmed",
    "In Progress",
    "Completed",
  ],
};

const EXTRA_CATEGORIES = INVOICE_ITEM_TYPES.filter(
  (category) =>
    !["Accommodation", "Event"].includes(category)
);

let indexInitialization;

export async function ensureBillingIndexes() {
  if (!indexInitialization) {
    indexInitialization = (async () => {
      await Promise.all([
        Invoice.init(),
        PaymentTransaction.init(),
      ]);

      await Promise.all([
        Invoice.createIndexes(),
        PaymentTransaction.createIndexes(),
      ]);
    })().catch((error) => {
      indexInitialization = undefined;
      throw error;
    });
  }

  await indexInitialization;
}

// ---------------------------------------------------------
// RESPONSE PRESENTATION
// ---------------------------------------------------------

export function presentInvoice(invoice) {
  const data =
    typeof invoice.toObject === "function"
      ? invoice.toObject()
      : { ...invoice };

  const netPaidMinor =
    data.paidMinor - data.refundedMinor;

  const payableMinor =
    data.status === "Void"
      ? 0
      : data.totalMinor - data.creditedMinor;

  const balanceMinor =
    payableMinor - netPaidMinor;

  let settlementStatus = "Unpaid";

  if (data.status === "Draft") {
    settlementStatus = "Draft";
  } else if (data.status === "Void") {
    settlementStatus = "Void";
  } else if (balanceMinor === 0) {
    settlementStatus = "Settled";
  } else if (netPaidMinor > 0) {
    settlementStatus = "Partially Paid";
  }

  delete data.billingVersion;

  return {
    ...data,

    items: data.items.map((item) => ({
      ...item,

      unitPrice: fromMinor(
        item.unitPriceMinor
      ),

      amount: fromMinor(
        item.amountMinor
      ),
    })),

    subtotal: fromMinor(
      data.subtotalMinor
    ),

    discount: fromMinor(
      data.discountMinor
    ),

    totalAmount: fromMinor(
      data.totalMinor
    ),

    creditedAmount: fromMinor(
      data.creditedMinor
    ),

    paidAmount: fromMinor(
      data.paidMinor
    ),

    refundedAmount: fromMinor(
      data.refundedMinor
    ),

    netPaidAmount: fromMinor(
      netPaidMinor
    ),

    payableAmount: fromMinor(
      payableMinor
    ),

    outstandingBalance: fromMinor(
      balanceMinor
    ),

    settlementStatus,
  };
}

export function presentTransaction(transaction) {
  const data =
    typeof transaction.toObject === "function"
      ? transaction.toObject()
      : { ...transaction };

  delete data.idempotencyKey;
  delete data.requestFingerprint;

  return {
    ...data,
    amount: fromMinor(data.amountMinor),
  };
}

// ---------------------------------------------------------
// SOURCE AND INVOICE LOCKING
// ---------------------------------------------------------

async function lockSource(
  sourceType,
  sourceId,
  session
) {
  const Model = SOURCE_MODELS[sourceType];

  if (!Model) {
    throw ApiError.badRequest(
      "Unsupported invoice source"
    );
  }

  const source = await Model.findOneAndUpdate(
    {
      _id: sourceId,
    },
    {
      $inc: {
        __v: 1,
      },
    },
    {
      session,
      returnDocument: "after",
    }
  );

  if (!source) {
    throw ApiError.notFound(
      "Related reservation not found"
    );
  }

  return source;
}

function assertBillableSource(
  sourceType,
  source
) {
  if (
    !BILLABLE_STATUSES[sourceType]
      ?.includes(source.status)
  ) {
    throw ApiError.conflict(
      `Financial collection is unavailable for a reservation with status ${source.status}`
    );
  }

  if (source.currency !== "LKR") {
    throw ApiError.conflict(
      "Unsupported reservation currency"
    );
  }
}

async function lockInvoice(
  invoiceId,
  session
) {
  const initial = await Invoice.findById(
    invoiceId
  ).session(session);

  if (!initial) {
    throw ApiError.notFound(
      "Invoice not found"
    );
  }

  // Always acquire the reservation lock first.
  const source = await lockSource(
    initial.sourceType,
    initial.sourceId,
    session
  );

  const invoice = await Invoice.findOneAndUpdate(
    {
      _id: invoiceId,
    },
    {
      $inc: {
        billingVersion: 1,
      },
    },
    {
      returnDocument: "after",
      session,
    }
  );

  if (!invoice) {
    throw ApiError.notFound(
      "Invoice not found"
    );
  }

  return {
    invoice,
    source,
  };
}

function assertDraft(invoice) {
  if (invoice.status !== "Draft") {
    throw ApiError.conflict(
      "Only draft invoices can be edited"
    );
  }
}

function assertIssued(invoice) {
  if (invoice.status !== "Issued") {
    throw ApiError.conflict(
      "An issued invoice is required"
    );
  }
}

function getNetPaid(invoice) {
  return (
    invoice.paidMinor -
    invoice.refundedMinor
  );
}

function getPayable(invoice) {
  return (
    invoice.totalMinor -
    invoice.creditedMinor
  );
}

function getBalance(invoice) {
  return (
    getPayable(invoice) -
    getNetPaid(invoice)
  );
}

function recalculateDraft(invoice) {
  invoice.subtotalMinor = sumMinor(
    invoice.items.map(
      (item) => item.amountMinor
    )
  );

  invoice.totalMinor = assertMinor(
    invoice.subtotalMinor -
    invoice.discountMinor
  );
}

// ---------------------------------------------------------
// ACCOMMODATION CHARGES
// ---------------------------------------------------------

function buildAccommodationCharges(
  source,
  adminId
) {
  const unitPriceMinor = toMinor(
    source.pricePerNight,
    "recorded room rate"
  );

  const quantity = source.totalNights;

  const subtotalMinor = multiplyMinor(
    unitPriceMinor,
    quantity
  );

  const discountMinor =
    source.offerSnapshot
      ? assertMinor(
          source.offerSnapshot.discountMinor
        )
      : 0;

  if (
    source.offerSnapshot &&
    source.offerSnapshot.originalSubtotalMinor !==
      subtotalMinor
  ) {
    throw ApiError.conflict(
      "The reservation offer snapshot requires financial review"
    );
  }

  const totalMinor = assertMinor(
    subtotalMinor - discountMinor
  );

  if (
    totalMinor !==
    toMinor(source.totalAmount)
  ) {
    throw ApiError.conflict(
      "The recorded reservation price does not reconcile with its original charges"
    );
  }

  return {
    sourceReference:
      source.bookingReference,

    customerName:
      source.guestName,

    email: source.email,

    phone: source.phone,

    items: [
      {
        description:
          source.roomTypeName ||
          "Accommodation",

        category: "Accommodation",

        quantity,

        unitPriceMinor,

        amountMinor: subtotalMinor,

        isBaseCharge: true,

        addedBy: adminId,
      },
    ],

    subtotalMinor,

    discountMinor,

    totalMinor,

    discountDescription:
      source.offerSnapshot
        ? source.offerSnapshot.name
        : "",
  };
}

// ---------------------------------------------------------
// EVENT CHARGES
// ---------------------------------------------------------

async function buildEventCharges(
  source,
  adminId,
  session
) {
  const quotation =
    await EventQuotation.findById(
      source.quotation
    ).session(session);

  if (
    !quotation ||
    quotation.status !== "Accepted" ||
    quotation.currency !== "LKR"
  ) {
    throw ApiError.conflict(
      "The event does not have a valid accepted quotation"
    );
  }

  const items = quotation.items.map(
    (item) => {
      const unitPriceMinor = toMinor(
        item.unitPrice
      );

      const amountMinor = multiplyMinor(
        unitPriceMinor,
        item.quantity
      );

      if (
        amountMinor !==
        toMinor(item.amount)
      ) {
        throw ApiError.conflict(
          "An event quotation item requires financial review"
        );
      }

      return {
        description: item.description,

        category: "Event",

        quantity: item.quantity,

        unitPriceMinor,

        amountMinor,

        isBaseCharge: true,

        addedBy: adminId,
      };
    }
  );

  const subtotalMinor = sumMinor(
    items.map(
      (item) => item.amountMinor
    )
  );

  const discountMinor = toMinor(
    quotation.discount
  );

  const totalMinor = assertMinor(
    subtotalMinor - discountMinor
  );

  if (
    subtotalMinor !==
      toMinor(quotation.subtotal) ||

    totalMinor !==
      toMinor(quotation.totalAmount) ||

    totalMinor !==
      toMinor(source.agreedAmount)
  ) {
    throw ApiError.conflict(
      "The accepted quotation and event booking amounts do not reconcile"
    );
  }

  return {
    sourceReference:
      source.reference,

    customerName:
      source.contactName,

    email: source.email,

    phone: source.phone,

    items,

    subtotalMinor,

    discountMinor,

    totalMinor,

    discountDescription:
      discountMinor > 0
        ? `Accepted quotation ${quotation.reference}`
        : "",
  };
}

// ---------------------------------------------------------
// CREATE INVOICE
// ---------------------------------------------------------

export async function createInvoiceRecord(
  body,
  adminId
) {
  const input = readBody(body, [
    "sourceType",
    "sourceId",
    "notes",
  ]);

  const sourceType = readEnum(
    input.sourceType,
    INVOICE_SOURCE_TYPES,
    "invoice source"
  );

  const sourceId = requireId(
    input.sourceId,
    "reservation ID"
  );

  const notes = readString(
    input.notes ?? "",
    "invoice notes",
    0,
    2000
  );

  await ensureBillingIndexes();

  return withInventoryTransaction(
    async (session) => {
      const source = await lockSource(
        sourceType,
        sourceId,
        session
      );

      const existing = await Invoice.findOne({
        sourceType,
        sourceId,
      }).session(session);

      if (existing) {
        return {
          invoice: existing,
          created: false,
        };
      }

      assertBillableSource(
        sourceType,
        source
      );

      const charges =
        sourceType === "Booking"
          ? buildAccommodationCharges(
              source,
              adminId
            )
          : await buildEventCharges(
              source,
              adminId,
              session
            );

      const [invoice] = await Invoice.create(
        [
          {
            reference:
              `HL-I-${randomUUID().toUpperCase()}`,

            sourceType,

            sourceId,

            ...charges,

            notes,

            currency: "LKR",

            status: "Draft",

            createdBy: adminId,
          },
        ],
        {
          session,
        }
      );

      return {
        invoice,
        created: true,
      };
    }
  );
}

// ---------------------------------------------------------
// ADD ADDITIONAL SERVICE CHARGES
// ---------------------------------------------------------

export async function addInvoiceCharge(
  invoiceId,
  body,
  adminId
) {
  requireId(invoiceId);

  const input = readBody(body, [
    "description",
    "category",
    "quantity",
    "unitPrice",
    "serviceRequest",
    "evidence",
  ]);

  const category = readEnum(
    input.category,
    EXTRA_CATEGORIES,
    "charge category"
  );

  const description = readString(
    input.description,
    "charge description",
    1,
    300
  );

  const quantity = readInteger(
    input.quantity,
    "quantity",
    1,
    100000
  );

  const unitPriceMinor = toMinor(
    input.unitPrice,
    "unit price"
  );

  const amountMinor = multiplyMinor(
    unitPriceMinor,
    quantity
  );

  if (amountMinor <= 0) {
    throw ApiError.badRequest(
      "Additional charges must have a positive amount"
    );
  }

  const evidence = readString(
    input.evidence,
    "charge evidence",
    1,
    500
  );

  const serviceRequest =
    input.serviceRequest == null
      ? null
      : requireId(
          input.serviceRequest,
          "service request ID"
        );

  await ensureBillingIndexes();

  return withInventoryTransaction(
    async (session) => {
      const {
        invoice,
        source,
      } = await lockInvoice(
        invoiceId,
        session
      );

      assertDraft(invoice);

      assertBillableSource(
        invoice.sourceType,
        source
      );

      if (invoice.items.length >= 200) {
        throw ApiError.conflict(
          "Invoice item limit reached"
        );
      }

      if (serviceRequest) {
        if (
          invoice.sourceType !== "Booking"
        ) {
          throw ApiError.badRequest(
            "Linked guest service requests require an accommodation invoice"
          );
        }

        const service =
          await ServiceRequest.findOneAndUpdate(
            {
              _id: serviceRequest,
            },
            {
              $inc: {
                __v: 1,
              },
            },
            {
              returnDocument: "after",
              session,
            }
          );

        if (
          !service ||
          service.status !== "Completed" ||
          String(service.booking) !==
            String(invoice.sourceId)
        ) {
          throw ApiError.conflict(
            "The service must be completed and linked to this reservation"
          );
        }

        const alreadyBilled =
          await Invoice.exists({
            "items.serviceRequest":
              serviceRequest,
          }).session(session);

        if (alreadyBilled) {
          throw ApiError.conflict(
            "This service request is already included in an invoice"
          );
        }
      }

      invoice.items.push({
        description,

        category,

        quantity,

        unitPriceMinor,

        amountMinor,

        isBaseCharge: false,

        evidence,

        ...(serviceRequest
          ? { serviceRequest }
          : {}),

        addedBy: adminId,
      });

      recalculateDraft(invoice);

      await invoice.save({
        session,
      });

      return invoice;
    }
  );
}

// ---------------------------------------------------------
// REMOVE DRAFT CHARGE
// ---------------------------------------------------------

export async function removeInvoiceCharge(
  invoiceId,
  itemId
) {
  requireId(invoiceId);

  requireId(
    itemId,
    "invoice item ID"
  );

  await ensureBillingIndexes();

  return withInventoryTransaction(
    async (session) => {
      const {
        invoice,
      } = await lockInvoice(
        invoiceId,
        session
      );

      assertDraft(invoice);

      const item = invoice.items.id(
        itemId
      );

      if (!item) {
        throw ApiError.notFound(
          "Invoice item not found"
        );
      }

      if (item.isBaseCharge) {
        throw ApiError.conflict(
          "Original reservation charges cannot be removed"
        );
      }

      if (item.serviceRequest) {
        await ServiceRequest.findOneAndUpdate(
          {
            _id: item.serviceRequest,
          },
          {
            $inc: {
              __v: 1,
            },
          },
          {
            session,
          }
        );
      }

      invoice.items.pull(
        item._id
      );

      recalculateDraft(invoice);

      await invoice.save({
        session,
      });

      return invoice;
    }
  );
}

// ---------------------------------------------------------
// ISSUE INVOICE
// ---------------------------------------------------------

export async function issueInvoiceRecord(
  invoiceId,
  body,
  adminId
) {
  requireId(invoiceId);

  const input = readBody(body, [
    "dueDate",
    "notes",
  ]);

  let dueDate = null;

  if (
    input.dueDate !== undefined &&
    input.dueDate !== null &&
    input.dueDate !== ""
  ) {
    dueDate = parseCalendarDate(
      input.dueDate
    );

    if (
      !dueDate ||
      dueDate < getHotelTodayUTC()
    ) {
      throw ApiError.badRequest(
        "Invoice due date cannot be in the past"
      );
    }
  }

  await ensureBillingIndexes();

  return withInventoryTransaction(
    async (session) => {
      const {
        invoice,
        source,
      } = await lockInvoice(
        invoiceId,
        session
      );

      assertDraft(invoice);

      assertBillableSource(
        invoice.sourceType,
        source
      );

      // Revalidate linked services before finalization.
      for (const item of invoice.items) {
        if (!item.serviceRequest) {
          continue;
        }

        const service =
          await ServiceRequest.findOneAndUpdate(
            {
              _id: item.serviceRequest,
            },
            {
              $inc: {
                __v: 1,
              },
            },
            {
              returnDocument: "after",
              session,
            }
          );

        if (
          !service ||
          service.status !== "Completed" ||
          String(service.booking) !==
            String(invoice.sourceId)
        ) {
          throw ApiError.conflict(
            "An invoice service charge is no longer linked to a valid completed service"
          );
        }
      }

      if (input.notes !== undefined) {
        invoice.notes = readString(
          input.notes,
          "invoice notes",
          0,
          2000
        );
      }

      recalculateDraft(invoice);

      invoice.dueDate = dueDate;

      invoice.status = "Issued";

      invoice.issuedAt = new Date();

      invoice.issuedBy = adminId;

      await invoice.save({
        session,
      });

      return invoice;
    }
  );
}

// ---------------------------------------------------------
// VOID INVOICE
// ---------------------------------------------------------

export async function voidInvoiceRecord(
  invoiceId,
  body,
  adminId
) {
  requireId(invoiceId);

  const input = readBody(body, [
    "reason",
  ]);

  const reason = readString(
    input.reason,
    "void reason",
    1,
    500
  );

  await ensureBillingIndexes();

  return withInventoryTransaction(
    async (session) => {
      const {
        invoice,
      } = await lockInvoice(
        invoiceId,
        session
      );

      if (invoice.status === "Void") {
        throw ApiError.conflict(
          "Invoice has already been voided"
        );
      }

      if (getNetPaid(invoice) !== 0) {
        throw ApiError.conflict(
          "Refund all retained payments before voiding this invoice"
        );
      }

      invoice.status = "Void";

      invoice.voidReason = reason;

      invoice.voidedAt = new Date();

      invoice.voidedBy = adminId;

      await invoice.save({
        session,
      });

      return invoice;
    }
  );
}

// ---------------------------------------------------------
// TRANSACTION VALIDATION
// ---------------------------------------------------------

function readTransactionKey(value) {
  const key = readString(
    value,
    "idempotency key",
    8,
    100
  );

  if (!/^[a-zA-Z0-9_-]+$/.test(key)) {
    throw ApiError.badRequest(
      "Invalid idempotency key format"
    );
  }

  return key;
}

function readExternalReference(value) {
  if (
    value === undefined ||
    value === null ||
    value === ""
  ) {
    return undefined;
  }

  return readString(
    value,
    "external transaction reference",
    1,
    150
  );
}

function validateTransactionInput(
  type,
  body
) {
  const common = [
    "amount",
    "idempotencyKey",
    "reason",
  ];

  const fields =
    type === "Payment"
      ? [
          ...common,
          "method",
          "purpose",
          "externalReference",
        ]
      : type === "Refund"
        ? [
            ...common,
            "originalPayment",
            "externalReference",
          ]
        : common;

  const input = readBody(
    body,
    fields
  );

  const amountMinor = toMinor(
    input.amount
  );

  if (amountMinor <= 0) {
    throw ApiError.badRequest(
      "Transaction amount must be greater than zero"
    );
  }

  const data = {
    type,

    amountMinor,

    reason: readString(
      input.reason ?? "",
      "transaction reason",
      type === "Payment" ? 0 : 1,
      500
    ),
  };

  if (type === "Payment") {
    data.method = readEnum(
      input.method,
      PAYMENT_METHODS,
      "payment method"
    );

    data.purpose = readEnum(
      input.purpose,
      PAYMENT_PURPOSES,
      "payment purpose"
    );
  }

  if (type === "Refund") {
    data.originalPayment = requireId(
      input.originalPayment,
      "original payment ID"
    );
  }

  if (type !== "Credit") {
    data.externalReference =
      readExternalReference(
        input.externalReference
      );
  }

  const idempotencyKey =
    readTransactionKey(
      input.idempotencyKey
    );

  const requestFingerprint =
    createHash("sha256")
      .update(
        JSON.stringify(data)
      )
      .digest("hex");

  return {
    data,
    idempotencyKey,
    requestFingerprint,
  };
}

// ---------------------------------------------------------
// APPLY PAYMENT
// ---------------------------------------------------------

function applyPayment(
  invoice,
  source,
  data
) {
  assertIssued(invoice);

  assertBillableSource(
    invoice.sourceType,
    source
  );

  const balance = getBalance(
    invoice
  );

  if (
    data.amountMinor > balance
  ) {
    throw ApiError.conflict(
      "Payment exceeds the outstanding invoice balance"
    );
  }

  if (
    data.purpose === "Settlement" &&
    data.amountMinor !== balance
  ) {
    throw ApiError.badRequest(
      "A settlement payment must equal the outstanding balance"
    );
  }

  if (
    data.purpose === "Partial Payment" &&
    data.amountMinor >= balance
  ) {
    throw ApiError.badRequest(
      "Use Settlement when paying the full outstanding balance"
    );
  }

  invoice.paidMinor = assertMinor(
    invoice.paidMinor +
    data.amountMinor
  );
}

// ---------------------------------------------------------
// APPLY REFUND
// ---------------------------------------------------------

async function applyRefund(
  invoice,
  data,
  session
) {
  assertIssued(invoice);

  const original =
    await PaymentTransaction.findOne({
      _id: data.originalPayment,

      invoice: invoice._id,

      type: "Payment",
    }).session(session);

  if (!original) {
    throw ApiError.notFound(
      "Original payment was not found for this invoice"
    );
  }

  const previousRefunds =
    await PaymentTransaction.find({
      invoice: invoice._id,

      type: "Refund",

      originalPayment: original._id,
    })
      .select("amountMinor")
      .session(session)
      .lean();

  const previouslyRefunded = sumMinor(
    previousRefunds.map(
      (item) => item.amountMinor
    )
  );

  const refundable =
    original.amountMinor -
    previouslyRefunded;

  if (
    data.amountMinor > refundable ||
    data.amountMinor > getNetPaid(invoice)
  ) {
    throw ApiError.conflict(
      "Refund exceeds the remaining refundable amount"
    );
  }

  // Refunds use the original payment method.
  data.method = original.method;

  invoice.refundedMinor = assertMinor(
    invoice.refundedMinor +
    data.amountMinor
  );
}

// ---------------------------------------------------------
// APPLY CREDIT
// ---------------------------------------------------------

function applyCredit(
  invoice,
  data
) {
  assertIssued(invoice);

  if (
    data.amountMinor >
    getBalance(invoice)
  ) {
    throw ApiError.conflict(
      "Credit exceeds the outstanding balance; refund any excess retained payment first"
    );
  }

  invoice.creditedMinor = assertMinor(
    invoice.creditedMinor +
    data.amountMinor
  );
}

// ---------------------------------------------------------
// RECORD FINANCIAL TRANSACTION
// ---------------------------------------------------------

export async function recordFinancialTransaction({
  invoiceId,
  type,
  body,
  adminId,
}) {
  requireId(invoiceId);

  readEnum(
    type,
    [
      "Payment",
      "Refund",
      "Credit",
    ],
    "transaction type"
  );

  const validated =
    validateTransactionInput(
      type,
      body
    );

  await ensureBillingIndexes();

  return withInventoryTransaction(
    async (session) => {
      const {
        invoice,
        source,
      } = await lockInvoice(
        invoiceId,
        session
      );

      // Prevent duplicate financial operations.
      const existing =
        await PaymentTransaction.findOne({
          invoice: invoice._id,

          idempotencyKey:
            validated.idempotencyKey,
        })
          .select("+requestFingerprint")
          .session(session);

      if (existing) {
        if (
          existing.requestFingerprint !==
          validated.requestFingerprint
        ) {
          throw ApiError.conflict(
            "This idempotency key has already been used for a different transaction"
          );
        }

        return {
          invoice,

          transaction: existing,

          replayed: true,
        };
      }

      // Use a fresh copy for transaction retries.
      const data = {
        ...validated.data,
      };

      if (type === "Payment") {
        applyPayment(
          invoice,
          source,
          data
        );
      } else if (type === "Refund") {
        await applyRefund(
          invoice,
          data,
          session
        );
      } else {
        applyCredit(
          invoice,
          data
        );
      }

      if (
        type !== "Credit" &&
        data.method !== "Cash" &&
        !data.externalReference
      ) {
        throw ApiError.badRequest(
          "A bank or terminal transaction reference is required"
        );
      }

      const prefix =
        type === "Payment"
          ? "HL-P"
          : type === "Refund"
            ? "HL-R"
            : "HL-C";

      const [transaction] =
        await PaymentTransaction.create(
          [
            {
              ...data,

              reference:
                `${prefix}-${randomUUID().toUpperCase()}`,

              invoice: invoice._id,

              currency: "LKR",

              idempotencyKey:
                validated.idempotencyKey,

              requestFingerprint:
                validated.requestFingerprint,

              recordedBy: adminId,
            },
          ],
          {
            session,
          }
        );

      await invoice.save({
        session,
      });

      return {
        invoice,

        transaction,

        replayed: false,
      };
    }
  );
}