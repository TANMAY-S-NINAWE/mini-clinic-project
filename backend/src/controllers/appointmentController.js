
const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");

// 1. Book an appointment
const bookAppointment = async (req, res) => {
    try {
        const {
            doctor,
            appointmentDate,
            appointmentTime,
            reason
        } = req.body;

        if (!doctor || !appointmentDate || !appointmentTime || !reason) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields"
            });
        }

        const doctorExists = await Doctor.findById(doctor);

        if (!doctorExists) {
            return res.status(404).json({
                success: false,
                message: "Doctor not found"
            });
        }

        const date = new Date(appointmentDate);

        if (Number.isNaN(date.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Invalid appointment date"
            });
        }

        if (date <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Appointment date must be in the future"
            });
        }

        // Check whether the doctor is already booked
        const existingAppointment = await Appointment.findOne({
            doctor,
            appointmentDate: date,
            appointmentTime,
            status: { $ne: "cancelled" }
        });

        if (existingAppointment) {
            return res.status(409).json({
                success: false,
                message: "This appointment slot is already booked"
            });
        }

        const appointment = await Appointment.create({
            patient: req.user.id,
            doctor,
            appointmentDate: date,
            appointmentTime,
            reason
        });

        res.status(201).json({
            success: true,
            message: "Appointment booked successfully",
            appointment
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// 2. Get logged-in patient's appointments
const getMyAppointments = async (req, res) => {
    try {
        const appointments = await Appointment.find({
            patient: req.user.id
        }).populate("doctor");

        res.status(200).json({
            success: true,
            count: appointments.length,
            appointments
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const cancelAppointment = async (req, res) => {
    try {
        const appointment = await Appointment.findOne({
            _id: req.params.id,
            patient: req.user.id
        });

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: "Appointment not found"
            });
        }

        if (appointment.status === "cancelled") {
            return res.status(400).json({
                success: false,
                message: "Appointment is already cancelled"
            });
        }

        if (appointment.status === "completed") {
            return res.status(400).json({
                success: false,
                message: "Completed appointments cannot be cancelled"
            });
        }

        appointment.status = "cancelled";
        await appointment.save();

        res.status(200).json({
            success: true,
            message: "Appointment cancelled successfully",
            appointment
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getDoctorAppointments = async (req, res) => {
    try {
        // Find the doctor profile using logged-in doctor's user ID
        const doctor = await Doctor.findOne({
            user: req.user.id
        });

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: "Doctor profile not found"
            });
        }

        // Find appointments assigned to this doctor
        const appointments = await Appointment.find({
            doctor: doctor._id
        })
        .populate("patient", "name email")
        .sort({ appointmentDate: 1 });

        res.status(200).json({
            success: true,
            count: appointments.length,
            appointments
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const updateAppointmentStatus = async (req, res) => {
    try {
        const { status } = req.body;

        // Validate status
        if (!["confirmed", "completed"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid status. Use confirmed or completed"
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

        // Find appointment belonging to this doctor
        const appointment = await Appointment.findOne({
            _id: req.params.id,
            doctor: doctor._id
        });

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: "Appointment not found"
            });
        }

        if (appointment.status === "cancelled") {
            return res.status(400).json({
                success: false,
                message: "Cancelled appointment cannot be updated"
            });
        }

        if (appointment.status === "completed") {
            return res.status(400).json({
                success: false,
                message: "Appointment is already completed"
            });
        }

        appointment.status = status;
        await appointment.save();

        res.status(200).json({
            success: true,
            message: "Appointment status updated successfully",
            appointment
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Admin: Get all appointments
const getAllAppointments = async (req, res) => {
    try {
        const appointments = await Appointment.find()
            .populate("patient", "name email")
            .populate({
                path: "doctor",
                populate: {
                    path: "user",
                    select: "name email"
                }
            })
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: appointments.length,
            appointments
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Admin: Get appointment by ID
const getAppointmentById = async (req, res) => {
    try {
        const appointment = await Appointment.findById(req.params.id)
            .populate("patient", "name email")
            .populate({
                path: "doctor",
                populate: {
                    path: "user",
                    select: "name email"
                }
            });

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: "Appointment not found"
            });
        }

        res.status(200).json({
            success: true,
            appointment
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Admin: Delete appointment
const deleteAppointment = async (req, res) => {
    try {
        const appointment = await Appointment.findByIdAndDelete(req.params.id);

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: "Appointment not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Appointment deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};



module.exports = {
    bookAppointment,
    getMyAppointments,
    cancelAppointment,
    getDoctorAppointments,
    updateAppointmentStatus,
    getAllAppointments,
    getAppointmentById,
    deleteAppointment
};
