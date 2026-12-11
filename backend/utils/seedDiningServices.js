import mongoose from "mongoose";

import env from "../config/env.js";

import connectDB, {
  disconnectDB,
} from "../config/db.js";

import DiningVenue from "../models/DiningVenue.js";
import DiningTable from "../models/DiningTable.js";
import DiningReservation from "../models/DiningReservation.js";
import MenuItem from "../models/MenuItem.js";
import Facility from "../models/Facility.js";
import ServiceRequest from "../models/ServiceRequest.js";

import {
  diningCatalog,
  facilityCatalog,
} from "../config/diningCatalog.js";

const shouldApply =
  process.argv.includes("--apply");

async function seedDiningServices() {
  let session;

  try {
    if (env.IS_PRODUCTION) {
      throw new Error(
        "Development seeding is disabled in production"
      );
    }

    await connectDB();

    console.log(
      "\nHALF LIGHT — DINING & SERVICES SEED"
    );

    console.log(
      `Mode: ${shouldApply ? "APPLY" : "PREVIEW"}`
    );

    const venuePreview = [];

    for (const definition of diningCatalog) {
      const existing =
        await DiningVenue.findOne({
          slug: definition.slug,
        });

      venuePreview.push({
        venue: definition.name,

        tables:
          definition.tableCapacities.length,

        seats:
          definition.tableCapacities.reduce(
            (sum, value) => sum + value,
            0
          ),

        action:
          existing
            ? "Preserve existing"
            : "Create",
      });
    }

    console.table(venuePreview);

    const [
      venues,
      tables,
      reservations,
      menuItems,
      facilities,
      serviceRequests,
      legacyReservations,
    ] = await Promise.all([
      DiningVenue.countDocuments(),
      DiningTable.countDocuments(),
      DiningReservation.countDocuments(),
      MenuItem.countDocuments(),
      Facility.countDocuments(),
      ServiceRequest.countDocuments(),

      DiningReservation.countDocuments({
        status: {
          $in: [
            "Pending",
            "Confirmed",
          ],
        },

        $or: [
          { venue: null },
          { table: null },
          { startAt: null },
          { endAt: null },
        ],
      }),
    ]);

    console.table({
      venues,
      tables,
      reservations,
      menuItems,
      facilities,
      serviceRequests,
      legacyReservations,
    });

    if (legacyReservations) {
      console.warn(
        "Existing unallocated dining reservations require administrator review."
      );
    }

    console.table(
      facilityCatalog.map(
        (facility) => ({
          facility: facility.name,
          category: facility.category,
          acceptsRequests:
            facility.acceptsRequests,
        })
      )
    );

    if (!shouldApply) {
      console.log(
        "Preview complete. No records changed."
      );

      return;
    }

    await Promise.all([
      DiningVenue.init(),
      DiningTable.init(),
      Facility.init(),
    ]);

    session =
      await mongoose.startSession();

    let result;

    await session.withTransaction(
      async () => {
        const stats = {
          createdVenues: 0,
          preservedVenues: 0,
          createdTables: 0,
          createdFacilities: 0,
          preservedFacilities: 0,
        };

        for (
          const definition of diningCatalog
        ) {
          const existing =
            await DiningVenue.findOne({
              slug: definition.slug,
            }).session(session);

          if (existing) {
            stats.preservedVenues++;
            continue;
          }

          const {
            tableCapacities,
            ...venueData
          } = definition;

          const [venue] =
            await DiningVenue.create(
              [
                {
                  ...venueData,
                  isActive: true,
                  acceptsReservations: true,
                },
              ],
              { session }
            );

          const prefix =
            definition.slug
              .split("-")
              .map(
                (word) =>
                  word[0].toUpperCase()
              )
              .join("");

          const tableData =
            tableCapacities.map(
              (capacity, index) => ({
                venue: venue._id,

                tableNumber:
                  `${prefix}-${String(index + 1).padStart(2, "0")}`,

                capacity,
                status: "Available",
              })
            );

          await DiningTable.insertMany(
            tableData,
            { session }
          );

          stats.createdVenues++;

          stats.createdTables +=
            tableData.length;
        }

        for (
          const definition of facilityCatalog
        ) {
          const existing =
            await Facility.exists({
              slug: definition.slug,
            }).session(session);

          if (existing) {
            stats.preservedFacilities++;
            continue;
          }

          await Facility.create(
            [
              {
                ...definition,
                isActive: true,
              },
            ],
            { session }
          );

          stats.createdFacilities++;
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
      "\nDining and services seed completed."
    );

    console.table(result);

    console.log(
      "Existing reservations and menu items were preserved."
    );

  } catch (error) {
    console.error(
      "[Dining Seed]",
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

seedDiningServices();