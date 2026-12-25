
const Consultation = require("../models/Consultation");
const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");

// Doctor: Create consultation
const createConsultation = async (req, res) => {
    try {
        const {
            appointment,
            symptoms,
            diagnosis,
            prescription,
            notes,
            followUpDate
        } = req.body;

        if (!appointment || !symptoms || !diagnosis) {
            return res.status(400).json({
                success: false,
                message: "Appointment, symptoms and diagnosis are required"
            });
        }

        // Find logged-in doctor's profile
        const doctor = await Doctor.findOne({
            user: req.user.id
        });

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: "Doctor profile not found"
            });
        }

        // Check whether appointment belongs to this doctor
        const appointmentData = await Appointment.findOne({
            _id: appointment,
            doctor: doctor._id,
            status: "completed"
        });

        if (!appointmentData) {
            return res.status(404).json({
                success: false,
                message: "Completed appointment not found for this doctor"
            });
        }

        // Check whether consultation already exists
        const existingConsultation = await Consultation.findOne({
            appointment
        });

        if (existingConsultation) {
            return res.status(400).json({
                success: false,
                message: "Consultation already exists for this appointment"
            });
        }

        const consultation = await Consultation.create({
            patient: appointmentData.patient,
            doctor: doctor._id,
            appointment,
            symptoms,
            diagnosis,
            prescription,
            notes,
            followUpDate
        });

        res.status(201).json({
            success: true,
            message: "Consultation created successfully",
            consultation
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Doctor: Get own consultations
const getDoctorConsultations = async (req, res) => {
    try {
        const doctor = await Doctor.findOne({
            user: req.user.id
        });

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: "Doctor profile not found"
            });
        }

        const consultations = await Consultation.find({
            doctor: doctor._id
        })
            .populate("patient", "name email")
            .populate("appointment")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: consultations.length,
            consultations
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Doctor: Update own consultation
const updateConsultation = async (req, res) => {
    try {
        const doctor = await Doctor.findOne({
            user: req.user.id
        });

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: "Doctor profile not found"
            });
        }

        const allowedFields = [
            "symptoms",
            "diagnosis",
            "prescription",
            "notes",
            "followUpDate"
        ];

        const updates = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        const consultation = await Consultation.findOneAndUpdate(
            {
                _id: req.params.id,
                doctor: doctor._id
            },
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        );

        if (!consultation) {
            return res.status(404).json({
                success: false,
                message: "Consultation not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Consultation updated successfully",
            consultation
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Patient: Get own consultation history
const getPatientConsultations = async (req, res) => {
    try {
        const consultations = await Consultation.find({
            patient: req.user.id
        })
            .populate("doctor")
            .populate("appointment")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: consultations.length,
            consultations
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Admin: Get all consultations
const getAllConsultations = async (req, res) => {
    try {
        const consultations = await Consultation.find()
            .populate("patient", "name email")
            .populate({
                path: "doctor",
                populate: {
                    path: "user",
                    select: "name email"
                }
            })
            .populate("appointment")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: consultations.length,
            consultations
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    createConsultation,
    getDoctorConsultations,
    updateConsultation,
    getPatientConsultations,
    getAllConsultations
};
