require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");

const seedAdmin = async () => {
  try {
    await connectDB();

    const email = "admin@docly.com";
    const existingAdmin = await User.findOne({ email });

    if (existingAdmin) {
      existingAdmin.name = "Docly Admin";
      existingAdmin.password = "admin123";
      existingAdmin.role = "admin";
      existingAdmin.isActive = true;
      existingAdmin.isDeleted = false;
      await existingAdmin.save();
      console.log("Admin user updated: admin@docly.com");
    } else {
      await User.create({
        name: "Docly Admin",
        email,
        password: "admin123",
        role: "admin",
      });
      console.log("Admin user created: admin@docly.com");
    }
  } catch (error) {
    console.error("Failed to seed admin user."+error);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
};

seedAdmin();
