
const express = require("express");
const router = express.Router();

const {
    bookAppointment,
    getMyAppointments,
    cancelAppointment ,
    getDoctorAppointments,
    updateAppointmentStatus,
    getAllAppointments,
    getAppointmentById,
    deleteAppointment
} = require("../controllers/appointmentController");

const { protect, authorize } = require("../middleware/auth");

// Patient books an appointment
router.post(
    "/",
    protect,
    authorize("patient"),
    bookAppointment
);

// Patient views their appointments
router.get(
    "/my",
    protect,
    authorize("patient"),
    getMyAppointments
);

// Patient cancels an appointment
router.patch(
    "/:id/cancel",
    protect,
    authorize("patient"),
    cancelAppointment
);

router.get(
    "/doctor",
    protect,
    authorize("doctor"),
    getDoctorAppointments
);
// Doctor updates appointment status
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
