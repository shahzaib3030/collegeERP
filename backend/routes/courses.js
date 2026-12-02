
const express = require("express");
const router = express.Router();

const Course = require("../models/Course");
const Teacher = require("../models/Teacher");
const { requireRole } = require("../middleware/auth");

// GET: Fetch courses
router.get("/", async (req, res) => {
  try {
    // Admin can see every course, including inactive courses.
    if (req.user.role === "admin") {
      const courses = await Course.find().sort({ createdAt: 1 });
      return res.status(200).json(courses);
    }

    // Teachers only see active courses assigned to their account.
    if (req.user.role === "teacher") {
      const teacher = await Teacher.findOne({ user: req.user.id });

      if (!teacher) {
        return res.status(200).json([]);
      }

      const normalize = (value) =>
        String(value || "").trim().toLowerCase();

      const courses = await Course.find({ status: "Active" }).sort({
        createdAt: 1,
      });

      const assignedCourses = courses.filter((course) => {
        const assignedTeacher = normalize(course.teacher);

        return (
          assignedTeacher === normalize(teacher.name) ||
          assignedTeacher === normalize(teacher.teacherId)
        );
      });

      return res.status(200).json(assignedCourses);
    }

    // Students can view active courses.
    const courses = await Course.find({ status: "Active" }).sort({
      createdAt: 1,
    });

    return res.status(200).json(courses);
  } catch (error) {
    console.error("Fetch courses error:", error.message);

    return res.status(500).json({
      message: "Failed to fetch courses",
    });
  }
});

// POST: Add a course (Admin only)
router.post("/", requireRole("admin"), async (req, res) => {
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

    return res.status(201).json({
      message: "Course created successfully",
      course,
    });
  } catch (error) {
    return res.status(400).json({
      message: "Failed to create course",
      error: error.message,
    });
  }
});

// PUT: Update a course (Admin only)
router.put("/:id", requireRole("admin"), async (req, res) => {
  try {
    const { id, courseId, ...fields } = req.body;

    const updateData = { ...fields };

    if (courseId !== undefined || id !== undefined) {
      updateData.courseId = courseId || id;
    }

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

    return res.status(200).json({
      message: "Course updated successfully",
      course,
    });
  } catch (error) {
    return res.status(400).json({
      message: "Failed to update course",
      error: error.message,
    });
  }
});

// DELETE: Remove a course (Admin only)
router.delete("/:id", requireRole("admin"), async (req, res) => {
  try {
    const course = await Course.findOneAndDelete({
      courseId: req.params.id,
    });

    if (!course) {
      return res.status(404).json({
        message: "Course not found",
      });
    }

    return res.status(200).json({
      message: "Course deleted successfully",
      course,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to delete course",
    });
  }
});

module.exports = router;
