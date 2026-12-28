
require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../src/models/User");

const resetDoctorPassword = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected");

    const doctor = await User.findOne({
      email: "doctor@miniclinic.com",
      role: "doctor"
    });

    if (!doctor) {
      console.log("Doctor account not found!");
      return;
    }

    doctor.password = "Doctor@12345";
    await doctor.save();

    console.log("Doctor password reset successfully!");
    console.log("Email: doctor@miniclinic.com");

  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

resetDoctorPassword();
