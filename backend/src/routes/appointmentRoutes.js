
const express = require("express");
const router = express.Router();

const { body } = require("express-validator");

const {
    bookAppointment,
    getMyAppointments,
    cancelAppointment,
    getDoctorAppointments,
    updateAppointmentStatus,
    getAllAppointments,
    getAppointmentById,
    deleteAppointment
} = require("../controllers/appointmentController");

const { protect, authorize } = require("../middleware/auth");
const validate = require("../middleware/validate");

// Appointment Booking Validation
const appointmentValidation = [
    body("doctor")
        .trim()
        .notEmpty()
        .withMessage("Doctor ID is required")
        .isMongoId()
        .withMessage("Invalid Doctor ID"),

    body("appointmentDate")
        .notEmpty()
        .withMessage("Appointment date is required")
        .isISO8601()
        .withMessage("Invalid appointment date"),

    body("appointmentTime")
        .trim()
        .notEmpty()
        .withMessage("Appointment time is required"),

    body("reason")
        .trim()
        .notEmpty()
        .withMessage("Appointment reason is required")
];

// Patient routes
router.post(
    "/",
    protect,
    authorize("patient"),
    appointmentValidation,
    validate,
    bookAppointment
);

router.get("/", (req, res) => {
    res.status(404).json({ success: false, message: "Route not found" });
});

router.get(
    "/my",
    protect,
    authorize("patient"),
    getMyAppointments
);

router.patch(
    "/:id/cancel",
    protect,
    authorize("patient"),
    cancelAppointment
);

// Doctor routes
router.get(
    "/doctor",
    protect,
    authorize("doctor"),
    getDoctorAppointments
);

router.patch(
    "/:id/status",
    protect,
    authorize("doctor"),
    updateAppointmentStatus
);

// Admin routes
router.get("/admin/all", protect, authorize("admin"), getAllAppointments);

router.get("/admin/:id", protect, authorize("admin"), getAppointmentById);

router.delete("/admin/:id", protect, authorize("admin"), deleteAppointment);

module.exports = router;
