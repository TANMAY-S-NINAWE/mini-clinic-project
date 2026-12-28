require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../src/models/User");

const resetAdminPassword = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected");

    const admin = await User.findOne({
      email: "admin@miniclinic.com",
      role: "admin"
    });

    if (!admin) {
      console.log("Admin account not found!");
      return;
    }

    admin.password = "Admin@12345";
    await admin.save();

    console.log("Admin password reset successfully!");
    console.log("Email: admin@miniclinic.com");
  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

resetAdminPassword();