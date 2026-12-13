import { randomUUID } from "node:crypto";

import EventQuotation, {
  QUOTATION_STATUSES,
} from "../models/EventQuotation.js";

import EventInquiry from "../models/EventInquiry.js";
import EventSpace from "../models/EventSpace.js";
import EventBooking from "../models/EventBooking.js";

import ApiError from "../utils/ApiError.js";

import {
  isValidAmount,
} from "../utils/validation.js";

import {
  parseCalendarDate,
  getHotelTodayUTC,
  addCalendarDays,
  addCalendarMonths,
} from "../utils/hotelDateTime.js";

import {
  getPagination,
  paginateModel,
} from "../utils/pagination.js";

import {
  readBody,
  requireId,
  readString,
  readInteger,
  readEnum,
} from "../utils/serviceValidation.js";

import {
  withInventoryTransaction,
} from "../services/inventoryService.js";

const POPULATE = [
  {
    path: "inquiry",
    select:
      "contactName email eventType expectedGuests status",
  },
  {
    path: "eventSpace",
    select: "name slug capacity",
  },
];

const TRANSITIONS = {
  Draft: ["Issued", "Cancelled"],
  Issued: ["Accepted", "Rejected", "Cancelled"],
  Accepted: [],
  Rejected: [],
  Superseded: [],
  Cancelled: [],
};

function calculateQuotation(
  items,
  discount = 0
) {
  if (
    !Array.isArray(items) ||
    !items.length ||
    items.length > 100
  ) {
    throw ApiError.badRequest(
      "Provide between 1 and 100 quotation items"
    );
  }

  if (!isValidAmount(discount)) {
    throw ApiError.badRequest(
      "Invalid quotation discount"
    );
  }

  let subtotalMinor = 0;

  const normalized = items.map((item) => {
    const input = readBody(item, [
      "description",
      "quantity",
      "unitPrice",
    ]);

    const description = readString(
      input.description,
      "item description",
      1,
      200
    );

    const quantity = readInteger(
      input.quantity,
      "quantity",
      1,
      100000
    );

    if (!isValidAmount(input.unitPrice)) {
      throw ApiError.badRequest(
        "Invalid unit price"
      );
    }

    const unitMinor =
      Math.round(input.unitPrice * 100);

    const amountMinor =
      unitMinor * quantity;

    if (
      !Number.isSafeInteger(amountMinor) ||
      amountMinor > 100000000000
    ) {
      throw ApiError.badRequest(
        "Quotation item amount is too large"
      );
    }

    subtotalMinor += amountMinor;

    return {
      description,
      quantity,
      unitPrice: unitMinor / 100,
      amount: amountMinor / 100,
    };
  });

  if (
    !Number.isSafeInteger(subtotalMinor) ||
    subtotalMinor > 100000000000
  ) {
    throw ApiError.badRequest(
      "Quotation total is too large"
    );
  }

  const discountMinor =
    Math.round(discount * 100);

  if (discountMinor > subtotalMinor) {
    throw ApiError.badRequest(
      "Discount cannot exceed the subtotal"
    );
  }

  return {
    items: normalized,
    subtotal: subtotalMinor / 100,
    discount: discountMinor / 100,
    totalAmount:
      (subtotalMinor - discountMinor) / 100,
    currency: "LKR",
  };
}

function validateQuotationInput(body) {
  const input = readBody(body, [
    "inquiry",
    "items",
    "discount",
    "validUntil",
    "terms",
  ]);

  requireId(
    input.inquiry,
    "inquiry ID"
  );

  const date = parseCalendarDate(
    input.validUntil
  );

  const today = getHotelTodayUTC();

  if (
    !date ||
    date < today ||
    date > addCalendarMonths(today, 12)
  ) {
    throw ApiError.badRequest(
      "Invalid quotation validity date"
    );
  }

  // Valid through the selected hotel-local day.
  const validUntil = new Date(
    addCalendarDays(date, 1).getTime() -
    330 * 60000
  );

  return {
    inquiry: input.inquiry,

    ...calculateQuotation(
      input.items,
      input.discount ?? 0
    ),

    validUntil,

    terms: readString(
      input.terms ?? "",
      "quotation terms",
      0,
      3000
    ),
  };
}

async function lockInquiry(
  inquiryId,
  session
) {
  const inquiry =
    await EventInquiry.findOneAndUpdate(
      { _id: inquiryId },
      {
        $inc: {
          quotationVersion: 1,
          __v: 1,
        },
      },
      {
        returnDocument: "after",
        session,
      }
    );

  if (!inquiry) {
    throw ApiError.notFound(
      "Event inquiry not found"
    );
  }

  return inquiry;
}

export const createEventQuotation =
  async (req, res) => {
    const input =
      validateQuotationInput(req.body);

    const data =
      await withInventoryTransaction(
        async (session) => {
          const inquiry = await lockInquiry(
            input.inquiry,
            session
          );

          if (
            ["Closed", "Cancelled"].includes(
              inquiry.status
            )
          ) {
            throw ApiError.conflict(
              "This inquiry is no longer open"
            );
          }

          const space = await EventSpace.findOne({
            _id: inquiry.eventSpace,
            isActive: true,
          }).session(session);

          if (!space) {
            throw ApiError.conflict(
              "The event space is unavailable"
            );
          }

          if (
            inquiry.expectedGuests >
            space.capacity
          ) {
            throw ApiError.conflict(
              "Event capacity exceeds the current venue capacity"
            );
          }

          const booking =
            await EventBooking.exists({
              inquiry: inquiry._id,

              status: {
                $in: [
                  "Confirmed",
                  "In Progress",
                  "Completed",
                ],
              },
            }).session(session);

          if (booking) {
            throw ApiError.conflict(
              "This inquiry already has an event booking"
            );
          }

          const previous =
            await EventQuotation.findOne({
              inquiry: inquiry._id,
            })
              .sort({ revision: -1 })
              .session(session);

          if (previous?.status === "Accepted") {
            throw ApiError.conflict(
              "An accepted quotation cannot be revised directly"
            );
          }

          if (
            previous &&
            ["Draft", "Issued"].includes(
              previous.status
            )
          ) {
            previous.status = "Superseded";

            await previous.save({
              session,
            });
          }

          const [quotation] =
            await EventQuotation.create(
              [
                {
                  ...input,

                  eventSpace:
                    inquiry.eventSpace,

                  reference:
                    `HL-Q-${randomUUID().toUpperCase()}`,

                  revision:
                    (previous?.revision ?? 0) + 1,

                  previousQuotation:
                    previous?._id ?? null,

                  recordedBy: req.admin._id,

                  status: "Draft",
                },
              ],
              { session }
            );

          return quotation;
        }
      );

    res.status(201).json({
      success: true,
      message: "Quotation created",
      data,
    });
  };

export const getEventQuotations =
  async (req, res) => {
    const filter = {};

    if (req.query.inquiry !== undefined) {
      filter.inquiry = requireId(
        req.query.inquiry,
        "inquiry ID"
      );
    }

    if (req.query.status !== undefined) {
      filter.status = readEnum(
        req.query.status,
        QUOTATION_STATUSES,
        "quotation status"
      );
    }

    const result = await paginateModel({
      model: EventQuotation,
      filter,
      populate: POPULATE,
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

export const getEventQuotationById =
  async (req, res) => {
    requireId(req.params.id);

    const data =
      await EventQuotation
        .findById(req.params.id)
        .populate(POPULATE);

    if (!data) {
      throw ApiError.notFound(
        "Quotation not found"
      );
    }

    res.set("Cache-Control", "no-store");

    res.json({
      success: true,
      data,
    });
  };

export const updateQuotationStatus =
  async (req, res) => {
    requireId(req.params.id);

    const input = readBody(req.body, [
      "status",
      "acceptanceEvidence",
    ]);

    const nextStatus = readEnum(
      input.status,
      QUOTATION_STATUSES,
      "quotation status"
    );

    const data =
      await withInventoryTransaction(
        async (session) => {
          const initial =
            await EventQuotation.findById(
              req.params.id
            ).session(session);

          if (!initial) {
            throw ApiError.notFound(
              "Quotation not found"
            );
          }

          const inquiry = await lockInquiry(
            initial.inquiry,
            session
          );

          const quotation =
            await EventQuotation.findById(
              req.params.id
            ).session(session);

          if (
            !TRANSITIONS[quotation.status]
              ?.includes(nextStatus)
          ) {
            throw ApiError.conflict(
              `Cannot change quotation from ${quotation.status} to ${nextStatus}`
            );
          }

          if (
            ["Issued", "Accepted"].includes(
              nextStatus
            )
          ) {
            if (
              ["Closed", "Cancelled"].includes(
                inquiry.status
              )
            ) {
              throw ApiError.conflict(
                "The inquiry is no longer open"
              );
            }

            if (
              quotation.validUntil <= new Date()
            ) {
              throw ApiError.conflict(
                "Quotation validity has expired"
              );
            }
          }

          if (nextStatus === "Issued") {
            quotation.issuedAt =
              new Date();
          }

          if (nextStatus === "Accepted") {
            quotation.acceptanceEvidence =
              readString(
                input.acceptanceEvidence,
                "acceptance evidence",
                1,
                1000
              );

            quotation.acceptedAt =
              new Date();
          }

          quotation.status =
            nextStatus;

          quotation.recordedBy =
            req.admin._id;

          await quotation.save({
            session,
          });

          return quotation;
        }
      );

    res.json({
      success: true,
      message: "Quotation status updated",
      data,
    });
  };