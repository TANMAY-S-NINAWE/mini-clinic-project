
require("dotenv").config();

const mongoose = require("mongoose");
const User = require("../src/models/User");

const createDoctor = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const email = "doctor@miniclinic.com";

        const existingDoctor = await User.findOne({ email });

        if (existingDoctor) {
            console.log("Doctor account already exists!");
            console.log("Doctor ID:", existingDoctor._id);
            return;
        }

        const doctor = await User.create({
            name: "Dr. Rahul Sharma",
            email,
            password: "Doctor@12345",
            role: "doctor"
        });

        console.log("Doctor account created successfully!");
        console.log("Doctor ID:", doctor._id);
        console.log("Email:", doctor.email);

    } catch (error) {
        console.error("Error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

createDoctor();
