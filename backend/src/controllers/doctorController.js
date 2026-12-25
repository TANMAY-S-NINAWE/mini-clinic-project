
const Doctor = require("../models/Doctor");
const User = require("../models/User");

// Get all doctors
const getDoctors = async (req, res) => {
    try {
        const doctors = await Doctor.find()
            .populate("user", "name email");

        res.status(200).json({
            success: true,
            count: doctors.length,
            doctors
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get doctor by ID
const getDoctorById = async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.params.id)
            .populate("user", "name email");

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: "Doctor not found"
            });
        }

        res.status(200).json({
            success: true,
            doctor
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Invalid doctor ID"
        });
    }
};

// Create doctor profile for an existing doctor account
const createDoctor = async (req, res) => {
    try {
        const {
            user,
            specialization,
            qualification,
            experience,
            consultationFee,
            availableDays,
            availableTime,
            about
        } = req.body;

        const doctorUser = await User.findById(user);

        if (!doctorUser || doctorUser.role !== "doctor") {
            return res.status(400).json({
                success: false,
                message: "A valid doctor user account is required"
            });
        }

        const existingDoctor = await Doctor.findOne({ user });

        if (existingDoctor) {
            return res.status(409).json({
                success: false,
                message: "Doctor profile already exists"
            });
        }

        const doctor = await Doctor.create({
            user,
            specialization,
            qualification,
            experience,
            consultationFee,
            availableDays,
            availableTime,
            about
        });

        res.status(201).json({
            success: true,
            message: "Doctor profile created successfully",
            doctor
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// Update doctor profile
const updateDoctor = async (req, res) => {
    try {
        const doctor = await Doctor.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        ).populate("user", "name email");

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: "Doctor not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Doctor updated successfully",
            doctor
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// Delete doctor profile
const deleteDoctor = async (req, res) => {
    try {
        const doctor = await Doctor.findByIdAndDelete(req.params.id);

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: "Doctor not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Doctor profile deleted successfully"
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Invalid doctor ID"
        });
    }
};

module.exports = {
    getDoctors,
    getDoctorById,
    createDoctor,
    updateDoctor,
    deleteDoctor
};
