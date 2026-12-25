const User = require("../models/User");
const Appointment = require("../models/Appointment");

// Admin: Get all patients
const getAllPatients = async (req, res) => {
    try {
        const patients = await User.find({ role: "patient" })
            .select("-password")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: patients.length,
            patients
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Admin: Get patient by ID
const getPatientById = async (req, res) => {
    try {
        const patient = await User.findOne({
            _id: req.params.id,
            role: "patient"
        }).select("-password");

        if (!patient) {
            return res.status(404).json({
                success: false,
                message: "Patient not found"
            });
        }

        res.status(200).json({
            success: true,
            patient
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Admin: Update patient
const updatePatient = async (req, res) => {
    try {
        const { name, email } = req.body;

        const patient = await User.findOneAndUpdate(
            {
                _id: req.params.id,
                role: "patient"
            },
            {
                $set: { name, email }
            },
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!patient) {
            return res.status(404).json({
                success: false,
                message: "Patient not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Patient updated successfully",
            patient
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Admin: Delete patient
const deletePatient = async (req, res) => {
    try {
        const patient = await User.findOneAndDelete({
            _id: req.params.id,
            role: "patient"
        });

        if (!patient) {
            return res.status(404).json({
                success: false,
                message: "Patient not found"
            });
        }

        // Delete the patient's appointment records
        await Appointment.deleteMany({
            patient: patient._id
        });

        res.status(200).json({
            success: true,
            message: "Patient and associated appointments deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    getAllPatients,
    getPatientById,
    updatePatient,
    deletePatient
};