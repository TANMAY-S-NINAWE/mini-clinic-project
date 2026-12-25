
const express = require("express");
const router = express.Router();

const {
    getAdminDashboard,
    getDoctorDashboard,
    getPatientDashboard
} = require("../controllers/dashboardController");

const { protect, authorize } = require("../middleware/auth");

// Admin Dashboard
router.get("/admin", protect, authorize("admin"), getAdminDashboard);

// Doctor Dashboard
router.get("/doctor", protect, authorize("doctor"), getDoctorDashboard);

// Patient Dashboard
router.get("/patient", protect, authorize("patient"), getPatientDashboard);

module.exports = router;
