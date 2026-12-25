
const express = require("express");
const router = express.Router();

const { body } = require("express-validator");

const { register, login } = require("../controllers/authController");
const validate = require("../middleware/validate");

// Registration Validation
const registerValidation = [
    body("name")
        .trim()
        .notEmpty()
        .withMessage("Name is required"),

    body("email")
        .trim()
        .isEmail()
        .withMessage("Please enter a valid email"),

    body("password")
        .isLength({ min: 6 })
        .withMessage("Password must be at least 6 characters long"),

    body("role")
        .optional()
        .isIn(["patient", "doctor"])
        .withMessage("Role must be patient or doctor")
];

// Register
router.post("/register", registerValidation, validate, register);

// Login (unchanged)
// Login Validation
const loginValidation = [
    body("email")
        .trim()
        .isEmail()
        .withMessage("Please enter a valid email"),

    body("password")
        .notEmpty()
        .withMessage("Password is required")
];

// Login
router.post("/login", loginValidation, validate, login);

module.exports = router;
