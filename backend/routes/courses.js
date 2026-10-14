const express = require("express");
const router = express.Router();
const Course = require("../models/Course");

// GET: Fetch all courses
router.get("/", async (req, res) => {
  try {
    const courses = await Course.find().sort({ createdAt: 1 });

    res.status(200).json(courses);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch courses",
      error: error.message,
    });
  }
});

// POST: Add a new course
router.post("/", async (req, res) => {
  try {
    const {
      id,
      courseId,
      name,
      department,
      semester,
      teacher,
      credits,
      status,
    } = req.body;

    const course = await Course.create({
      courseId: courseId || id,
      name,
      department,
      semester,
      teacher,
      credits,
      status,
    });

    res.status(201).json({
      message: "Course created successfully",
      course,
    });
  } catch (error) {
    res.status(400).json({
      message: "Failed to create course",
      error: error.message,
    });
  }
});

// PUT: Update a course
router.put("/:id", async (req, res) => {
  try {
    const {
      id,
      courseId,
      name,
      department,
      semester,
      teacher,
      credits,
      status,
    } = req.body;

    const updateData = {
      courseId: courseId || id,
      name,
      department,
      semester,
      teacher,
      credits,
      status,
    };

    // Ignore fields not supplied in the request
    Object.keys(updateData).forEach((key) => {
      if (updateData[key] === undefined) {
        delete updateData[key];
      }
    });

    const course = await Course.findOneAndUpdate(
      { courseId: req.params.id },
      updateData,
      { new: true, runValidators: true }
    );

    if (!course) {
      return res.status(404).json({
        message: "Course not found",
      });
    }

    res.status(200).json({
      message: "Course updated successfully",
      course,
    });
  } catch (error) {
    res.status(400).json({
      message: "Failed to update course",
      error: error.message,
    });
  }
});

// DELETE: Remove a course
router.delete("/:id", async (req, res) => {
  try {
    const course = await Course.findOneAndDelete({
      courseId: req.params.id,
    });

    if (!course) {
      return res.status(404).json({
        message: "Course not found",
      });
    }

    res.status(200).json({
      message: "Course deleted successfully",
      course,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete course",
      error: error.message,
    });
  }
});

module.exports = router;

