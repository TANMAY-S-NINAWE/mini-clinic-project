
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../src/models/User");

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const existingAdmin = await User.findOne({
            email: "admin@miniclinic.com"
        });

        if (existingAdmin) {
            console.log("Admin account already exists!");
            return;
        }

        const admin = await User.create({
            name: "Clinic Admin",
            email: "admin@miniclinic.com",
            password: "Admin@12345",
            role: "admin"
        });

        console.log("Admin created successfully!");
        console.log("Admin ID:", admin._id);
        console.log("Email:", admin.email);

    } catch (error) {
        console.error("Error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();
