
const express = require("express");
const Teacher = require("../models/Teacher");

const router = express.Router();

// GET: Fetch all teachers
router.get("/", async (req, res) => {
  try {
    const teachers = await Teacher.find().sort({ createdAt: -1 });
    res.status(200).json(teachers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST: Add a teacher
router.post("/", async (req, res) => {
  try {
    const teacher = await Teacher.create(req.body);
    res.status(201).json(teacher);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT: Update a teacher using teacherId
router.put("/:id", async (req, res) => {
  try {
    const teacher = await Teacher.findOneAndUpdate(
      { teacherId: req.params.id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }

    res.status(200).json(teacher);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE: Remove a teacher using teacherId
router.delete("/:id", async (req, res) => {
  try {
    const teacher = await Teacher.findOneAndDelete({
      teacherId: req.params.id,
    });

    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }

    res.status(200).json({
      message: "Teacher deleted successfully",
      teacher,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;