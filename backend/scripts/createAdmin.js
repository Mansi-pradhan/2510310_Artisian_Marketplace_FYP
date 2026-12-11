const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");

const run = async () => {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD, MONGO_URI } = process.env;
  if (!MONGO_URI || !ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error("Set MONGO_URI, ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD in backend/.env");
  }
  if (ADMIN_PASSWORD.length < 12 || !/[A-Z]/.test(ADMIN_PASSWORD) || !/[a-z]/.test(ADMIN_PASSWORD)
    || !/[0-9]/.test(ADMIN_PASSWORD) || !/[^A-Za-z0-9]/.test(ADMIN_PASSWORD)) {
    throw new Error("ADMIN_PASSWORD must be at least 12 characters and include upper/lowercase letters, a number, and a symbol");
  }

  await connectDB();
  const email = ADMIN_EMAIL.trim().toLowerCase();
  let admin = await User.findOne({ email });
  if (admin) {
    admin.role = "admin";
    admin.emailVerified = true;
    await admin.save();
    console.log(`Promoted existing account ${email} to admin. Its password was not changed.`);
  } else {
    admin = await User.create({
      name: ADMIN_NAME.trim(),
      email,
      password: ADMIN_PASSWORD,
      role: "admin",
      emailVerified: true,
    });
    console.log(`Admin account created for ${email}.`);
  }
};

run()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
