
const mongoose = require("mongoose");

const consultationSchema = new mongoose.Schema(
    {
        patient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        doctor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Doctor",
            required: true
        },

        appointment: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Appointment",
            required: true,
            unique: true
        },

        symptoms: {
            type: String,
            required: true,
            trim: true
        },

        diagnosis: {
            type: String,
            required: true,
            trim: true
        },

        prescription: {
            type: String,
            default: ""
        },

        notes: {
            type: String,
            default: ""
        },

        followUpDate: {
            type: Date,
            default: null
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Consultation", consultationSchema);
