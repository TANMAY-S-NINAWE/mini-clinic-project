
const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true
        },
        specialization: {
            type: String,
            required: true,
            trim: true
        },
        qualification: {
            type: String,
            required: true
        },
        experience: {
            type: Number,
            default: 0
        },
        consultationFee: {
            type: Number,
            required: true
        },
        availableDays: {
            type: [String],
            default: []
        },
        availableTime: {
            type: String,
            default: "09:00 AM - 05:00 PM"
        },
        about: {
            type: String,
            default: ""
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Doctor", doctorSchema);
