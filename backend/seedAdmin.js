const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("./models/user.model");
const connectDB = require("./config/db");

const seedAdmin = async () => {
  try {
    await connectDB();
    console.log("✅ Connected to database");

    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
      console.error("❌ Missing ADMIN_EMAIL or ADMIN_PASSWORD environment variables");
      process.exit(1);
    }
    // Check if admin already exists
    const existingAdmin = await User.findOne({ email });
    if (existingAdmin) {
      console.log("⚠️  Admin user already exists:", email);
      process.exit(0);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create admin user
    const admin = await User.create({
      name: "Admin",
      email,
      password: hashedPassword,
      role: "admin",
      verified: true,
      contact: "+1234567890",
    });

    console.log("✅ Admin user created successfully!");
    console.log("📧 Email:", email);
    console.log("ℹ️  Store the admin credentials securely; the password is not logged.");
    console.log("👤 Admin ID:", admin._id);

    process.exit(0);
  } catch (error) {
    console.error("❌ Error creating admin:", error.message);
    process.exit(1);
  }
};

seedAdmin();
