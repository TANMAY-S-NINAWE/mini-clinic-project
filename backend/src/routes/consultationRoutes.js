
const express = require("express");
const router = express.Router();

const { body } = require("express-validator");

const {
    createConsultation,
    getDoctorConsultations,
    updateConsultation,
    getPatientConsultations,
    getAllConsultations
} = require("../controllers/consultationController");

const { protect, authorize } = require("../middleware/auth");
const validate = require("../middleware/validate");

// Consultation Creation Validation
const consultationValidation = [
    body("appointment")
        .trim()
        .notEmpty()
        .withMessage("Appointment ID is required")
        .isMongoId()
        .withMessage("Invalid Appointment ID"),

    body("symptoms")
        .trim()
        .notEmpty()
        .withMessage("Symptoms are required"),

    body("diagnosis")
        .trim()
        .notEmpty()
        .withMessage("Diagnosis is required")
];

// Doctor routes
router.post(
    "/",
    protect,
    authorize("doctor"),
    consultationValidation,
    validate,
    createConsultation
);

router.get(
    "/doctor",
    protect,
    authorize("doctor"),
    getDoctorConsultations
);

router.put(
    "/:id",
    protect,
    authorize("doctor"),
    updateConsultation
);

// Patient route
router.get(
    "/patient/my",
    protect,
    authorize("patient"),
    getPatientConsultations
);

// Admin route
router.get(
    "/admin/all",
    protect,
    authorize("admin"),
    getAllConsultations
);

module.exports = router;
