const express = require("express");
const router = express.Router();
const Performance = require("../models/Performance");

// Generate a unique Performance ID
async function generatePerformanceId() {
  let performanceId;

  do {
    performanceId = `PER${Date.now()}${Math.floor(
      Math.random() * 1000
    )}`;
  } while (await Performance.exists({ performanceId }));

  return performanceId;
}

// GET: Fetch all performance records
router.get("/", async (req, res) => {
  try {
    const records = await Performance.find().sort({ createdAt: -1 });
    res.json(records);
  } catch (error) {
    console.error("Fetch performance error:", error);
    res.status(500).json({
      message: "Failed to fetch performance records",
      error: error.message
    });
  }
});

// GET: Fetch one performance record
router.get("/:id", async (req, res) => {
  try {
    const record = await Performance.findById(req.params.id);

    if (!record) {
      return res.status(404).json({
        message: "Performance record not found"
      });
    }

    res.json(record);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch performance record",
      error: error.message
    });
  }
});

// POST: Add marks
router.post("/", async (req, res) => {
  try {
    const {
      studentId,
      studentName,
      course,
      semester,
      marks,
      totalMarks
    } = req.body;

    if (
      !studentName?.trim() ||
      !course?.trim() ||
      !semester ||
      marks === undefined ||
      marks === "" ||
      totalMarks === undefined ||
      totalMarks === ""
    ) {
      return res.status(400).json({
        message: "Please fill all required fields"
      });
    }

    const numericMarks = Number(marks);
    const numericTotal = Number(totalMarks);

    if (
      !Number.isFinite(numericMarks) ||
      !Number.isFinite(numericTotal) ||
      numericTotal <= 0 ||
      numericMarks < 0 ||
      numericMarks > numericTotal
    ) {
      return res.status(400).json({
        message: "Marks must be between 0 and total marks"
      });
    }

    const record = await Performance.create({
      performanceId: await generatePerformanceId(),
      studentId: studentId || "",
      studentName: studentName.trim(),
      course: course.trim(),
      semester: String(semester).trim(),
      marks: numericMarks,
      totalMarks: numericTotal
    });

    res.status(201).json(record);
  } catch (error) {
    console.error("Add performance error:", error);
    res.status(error.code === 11000 ? 409 : 500).json({
      message: "Failed to add performance record",
      error: error.message
    });
  }
});

// PUT: Update marks
router.put("/:id", async (req, res) => {
  try {
    const {
      studentId,
      studentName,
      course,
      semester,
      marks,
      totalMarks
    } = req.body;

    if (
      !studentName?.trim() ||
      !course?.trim() ||
      !semester ||
      marks === undefined ||
      marks === "" ||
      totalMarks === undefined ||
      totalMarks === ""
    ) {
      return res.status(400).json({
        message: "Please fill all required fields"
      });
    }

    const numericMarks = Number(marks);
    const numericTotal = Number(totalMarks);

    if (
      !Number.isFinite(numericMarks) ||
      !Number.isFinite(numericTotal) ||
      numericTotal <= 0 ||
      numericMarks < 0 ||
      numericMarks > numericTotal
    ) {
      return res.status(400).json({
        message: "Marks must be between 0 and total marks"
      });
    }

    const record = await Performance.findById(req.params.id);

    if (!record) {
      return res.status(404).json({
        message: "Performance record not found"
      });
    }

    record.studentId = studentId || "";
    record.studentName = studentName.trim();
    record.course = course.trim();
    record.semester = String(semester).trim();
    record.marks = numericMarks;
    record.totalMarks = numericTotal;

    await record.save();

    res.json(record);
  } catch (error) {
    console.error("Update performance error:", error);
    res.status(500).json({
      message: "Failed to update performance record",
      error: error.message
    });
  }
});

// DELETE: Remove marks
router.delete("/:id", async (req, res) => {
  try {
    const record = await Performance.findByIdAndDelete(req.params.id);

    if (!record) {
      return res.status(404).json({
        message: "Performance record not found"
      });
    }

    res.json({
      message: "Performance record deleted successfully"
    });
  } catch (error) {
    console.error("Delete performance error:", error);
    res.status(500).json({
      message: "Failed to delete performance record",
      error: error.message
    });
  }
});

module.exports = router;

