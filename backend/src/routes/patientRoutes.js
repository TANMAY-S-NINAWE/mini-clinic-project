const express = require("express");
const router = express.Router();

const {
    getAllPatients,
    getPatientById,
    updatePatient,
    deletePatient
} = require("../controllers/patientController");

const { protect, authorize } = require("../middleware/auth");

// Admin routes
router.get("/", protect, authorize("admin"), getAllPatients);

router.get("/:id", protect, authorize("admin"), getPatientById);

router.put("/:id", protect, authorize("admin"), updatePatient);

router.delete("/:id", protect, authorize("admin"), deletePatient);

module.exports = router;