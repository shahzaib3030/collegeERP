
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const studentRoutes = require("./routes/students");
const teacherRoutes = require("./routes/teachers");
const departmentRoutes = require("./routes/departments");
const courseRoutes = require("./routes/courses");
const attendanceRoutes = require("./routes/attendance");
const performanceRoutes = require("./routes/performance");




require("dotenv").config();

const app = express();


app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175",
    "http://localhost:5176"
  ]
}));

app.use(express.json());

app.use("/api/students", studentRoutes);
app.use("/api/teachers", teacherRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/performance", performanceRoutes);



// MongoDB connection status
let databaseConnected = false;

// Connect to local MongoDB
mongoose
  .connect(
    process.env.MONGODB_URI ||
      "mongodb://127.0.0.1:27017/collegeERP"
  )
  .then(() => {
    databaseConnected = true;
    console.log("MongoDB connected successfully!");
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
  });

// Homepage
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "College ERP Backend is running!"
  });
});

// API health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    service: "College ERP API",
    database: databaseConnected ? "Connected" : "Disconnected"
  });
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`College ERP backend running on port ${PORT}`);
});