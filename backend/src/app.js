
const express = require("express");
const cors = require("cors");
const doctorRoutes = require("./routes/doctorRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");

const app = express();

const authRoutes = require("./routes/authRoutes");
app.use(cors());
app.use(express.json());
app.use("/api/doctors", doctorRoutes);
app.use("/api/appointments", appointmentRoutes);



app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Mini Clinic API is running!"
    });
});

app.use("/api/auth", authRoutes);

module.exports = app;
