import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../models/User.js";

dotenv.config();

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const phone = "9999999999";

    const existing = await User.findOne({ phone });

    if (existing) {
      console.log("❌ Admin already exists:", existing._id);
      process.exit(0);
    }

    const admin = await User.create({
      phone,
      roles: ["ADMIN"], // 🔐 ONLY ADMIN
    });

    console.log("✅ Admin created successfully");
    console.log(admin);

    process.exit(0);
  } catch (error) {
    console.error("❌ Failed to create admin:", error);
    process.exit(1);
  }
};

createAdmin();
