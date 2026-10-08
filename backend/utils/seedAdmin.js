import dotenv from "dotenv";

import connectDB from "../config/db.js";
import Admin from "../models/Admin.js";

dotenv.config();

const seedAdmin = async () => {
  try {
    await connectDB();

    const adminName = process.env.ADMIN_NAME;
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminName || !adminEmail || !adminPassword) {
      throw new Error(
        "ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env"
      );
    }

    const cleanEmail = adminEmail
      .trim()
      .toLowerCase();

    // -----------------------------------------------------
    // FIND EXISTING ADMIN
    // -----------------------------------------------------

    let admin = await Admin.findOne({
      email: cleanEmail,
    });

    // -----------------------------------------------------
    // UPDATE EXISTING ADMIN
    // -----------------------------------------------------

    if (admin) {
      admin.name = adminName.trim();
      admin.password = adminPassword;
      admin.role = "admin";

      await admin.save();

      console.log(
        "Existing admin updated successfully"
      );
    }

    // -----------------------------------------------------
    // CREATE ADMIN IF IT DOES NOT EXIST
    // -----------------------------------------------------

    else {
      admin = await Admin.create({
        name: adminName.trim(),
        email: cleanEmail,
        password: adminPassword,
        role: "admin",
      });

      console.log(
        "Admin created successfully"
      );
    }

    console.log(`Name: ${admin.name}`);
    console.log(`Email: ${admin.email}`);
    console.log(`Role: ${admin.role}`);

    process.exit(0);
  } catch (error) {
    console.error(
      `Admin seed error: ${error.message}`
    );

    process.exit(1);
  }
};

seedAdmin();