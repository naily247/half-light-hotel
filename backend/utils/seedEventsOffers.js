import mongoose from "mongoose";

import env from "../config/env.js";

import connectDB, {
  disconnectDB,
} from "../config/db.js";

import EventSpace from "../models/EventSpace.js";
import EventInquiry from "../models/EventInquiry.js";
import EventQuotation from "../models/EventQuotation.js";
import EventBooking from "../models/EventBooking.js";
import Offer from "../models/Offer.js";
import Notification from "../models/Notification.js";

import {
  eventSpaceCatalog,
  offerCatalog,
} from "../config/eventOfferCatalog.js";

const shouldApply =
  process.argv.includes("--apply");

async function seedEventsOffers() {
  let session;

  try {
    if (env.IS_PRODUCTION) {
      throw new Error(
        "Development seeding is disabled in production"
      );
    }

    await connectDB();

    console.log(
      "\nHALF LIGHT — EVENTS & OFFERS SEED"
    );

    console.log(
      `Mode: ${shouldApply ? "APPLY" : "PREVIEW"}`
    );

    const existingSpaces =
      await EventSpace.find()
        .select("name slug capacity")
        .lean();

    const knownSlugs = new Set(
      eventSpaceCatalog.map(
        (item) => item.slug
      )
    );

    const unmatched =
      existingSpaces.filter(
        (space) =>
          !knownSlugs.has(space.slug)
      );

    if (unmatched.length) {
      console.warn(
        "Existing unmatched event spaces require review."
      );

      console.table(unmatched);

      process.exitCode = 1;

      return;
    }

    const spacePreview = [];

    for (const item of eventSpaceCatalog) {
      const existing =
        existingSpaces.find(
          (space) =>
            space.slug === item.slug
        );

      spacePreview.push({
        name: item.name,
        slug: item.slug,

        capacity:
          existing?.capacity ??
          item.capacity,

        action:
          existing
            ? "Preserve"
            : "Create",
      });
    }

    console.table(spacePreview);

    const offerPreview = [];

    for (const item of offerCatalog) {
      const existing =
        await Offer.exists({
          slug: item.slug,
        });

      offerPreview.push({
        name: item.name,
        unit: item.priceUnit,

        action:
          existing
            ? "Preserve"
            : "Create",
      });
    }

    console.table(offerPreview);

    console.table({
      existingSpaces:
        existingSpaces.length,

      inquiries:
        await EventInquiry.countDocuments(),

      quotations:
        await EventQuotation.countDocuments(),

      eventBookings:
        await EventBooking.countDocuments(),

      offers:
        await Offer.countDocuments(),

      notifications:
        await Notification.countDocuments(),
    });

    if (!shouldApply) {
      console.log(
        "Preview complete. No operational records changed."
      );

      return;
    }

    await Promise.all([
      EventSpace.init(),
      EventInquiry.init(),
      EventQuotation.init(),
      EventBooking.init(),
      Offer.init(),
      Notification.init(),
    ]);

    session =
      await mongoose.startSession();

    let result;

    await session.withTransaction(
      async () => {
        const stats = {
          createdSpaces: 0,
          preservedSpaces: 0,
          createdOffers: 0,
          preservedOffers: 0,
        };

        for (const definition of
          eventSpaceCatalog) {
          const existing =
            await EventSpace.exists({
              slug: definition.slug,
            }).session(session);

          if (existing) {
            stats.preservedSpaces++;
            continue;
          }

          await EventSpace.create(
            [
              {
                ...definition,

                startingPrice: 0,
                area: 0,
                images: [],

                isActive: true,
              },
            ],
            { session }
          );

          stats.createdSpaces++;
        }

        for (const definition of
          offerCatalog) {
          const existing =
            await Offer.exists({
              slug: definition.slug,
            }).session(session);

          if (existing) {
            stats.preservedOffers++;
            continue;
          }

          await Offer.create(
            [
              {
                ...definition,

                pricingType: "Enquiry",

                price: null,
                discountValue: null,

                validFrom: null,
                validUntil: null,

                bookingEnabled: false,
                isPublished: true,

                inclusions: [],
              },
            ],
            { session }
          );

          stats.createdOffers++;
        }

        result = stats;
      },
      {
        readConcern: {
          level: "snapshot",
        },
        writeConcern: {
          w: "majority",
        },
      }
    );

    console.log(
      "\nEvents and offers seed completed."
    );

    console.table(result);

    console.log(
      "Existing operational records were preserved."
    );

  } catch (error) {
    console.error(
      "[Events & Offers Seed]",
      error.message
    );

    process.exitCode = 1;

  } finally {
    if (session) {
      await session.endSession();
    }

    await disconnectDB();
  }
}

seedEventsOffers();