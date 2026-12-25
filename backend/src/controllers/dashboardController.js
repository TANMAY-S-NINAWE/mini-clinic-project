
const User = require("../models/User");
const Doctor = require("../models/Doctor");
const Appointment = require("../models/Appointment");
const Consultation = require("../models/Consultation");

// Admin Dashboard
const getAdminDashboard = async (req, res) => {
    try {
        // Count patients
        const totalPatients = await User.countDocuments({
            role: "patient"
        });

        // Count doctors
        const totalDoctors = await Doctor.countDocuments();

        // Count appointments
        const totalAppointments = await Appointment.countDocuments();

        // Count consultations
        const totalConsultations = await Consultation.countDocuments();

        // Appointment statistics
        const pendingAppointments = await Appointment.countDocuments({
            status: "pending"
        });

        const confirmedAppointments = await Appointment.countDocuments({
            status: "confirmed"
        });

        const completedAppointments = await Appointment.countDocuments({
            status: "completed"
        });

        const cancelledAppointments = await Appointment.countDocuments({
            status: "cancelled"
        });

        res.status(200).json({
            success: true,
            dashboard: {
                totalPatients,
                totalDoctors,
                totalAppointments,
                totalConsultations,

                appointments: {
                    pending: pendingAppointments,
                    confirmed: confirmedAppointments,
                    completed: completedAppointments,
                    cancelled: cancelledAppointments
                }
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Doctor Dashboard
const getDoctorDashboard = async (req, res) => {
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

        const doctorId = doctor._id;

        const totalAppointments = await Appointment.countDocuments({
            doctor: doctorId
        });

        const pendingAppointments = await Appointment.countDocuments({
            doctor: doctorId,
            status: "pending"
        });

        const confirmedAppointments = await Appointment.countDocuments({
            doctor: doctorId,
            status: "confirmed"
        });

        const completedAppointments = await Appointment.countDocuments({
            doctor: doctorId,
            status: "completed"
        });

        const cancelledAppointments = await Appointment.countDocuments({
            doctor: doctorId,
            status: "cancelled"
        });

        const totalConsultations = await Consultation.countDocuments({
            doctor: doctorId
        });

        // Today's appointments
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const endOfDay = new Date();
        endOfDay.setHours(23, 59, 59, 999);

        const todayAppointments = await Appointment.countDocuments({
            doctor: doctorId,
            appointmentDate: {
                $gte: startOfDay,
                $lte: endOfDay
            }
        });

        res.status(200).json({
            success: true,
            dashboard: {
                totalAppointments,
                todayAppointments,
                totalConsultations,
                appointments: {
                    pending: pendingAppointments,
                    confirmed: confirmedAppointments,
                    completed: completedAppointments,
                    cancelled: cancelledAppointments
                }
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


const getPatientDashboard = async (req, res) => {
    try {
        const patientId = req.user.id;

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const totalAppointments = await Appointment.countDocuments({
            patient: patientId
        });

        const upcomingAppointments = await Appointment.countDocuments({
            patient: patientId,
            appointmentDate: { $gte: today },
            status: { $in: ["pending", "confirmed"] }
        });

        const cancelledAppointments = await Appointment.countDocuments({
            patient: patientId,
            status: "cancelled"
        });

        const totalConsultations = await Consultation.countDocuments({
            patient: patientId
        });

        res.status(200).json({
            success: true,
            dashboard: {
                totalAppointments,
                upcomingAppointments,
                cancelledAppointments,
                totalConsultations
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    getAdminDashboard,
    getDoctorDashboard,
    getPatientDashboard
};
