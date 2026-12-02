
const express = require("express");
const Teacher = require("../models/Teacher");
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const { requireRole } = require("../middleware/auth");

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

// POST: Add a teacher and link an existing teacher login
router.post("/", requireRole("admin"), async (req, res) => {
  try {
    const { name, teacherId, email, department } = req.body;

    if (!name || !teacherId || !email || !department) {
      return res.status(400).json({
        message: "Name, teacher ID, email, and department are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
      role: "teacher",
    });

    const teacherData = {
      ...req.body,
      email: normalizedEmail,
    };

    if (user) {
      teacherData.user = user._id;
    }

    const teacher = await Teacher.create(teacherData);

    res.status(201).json({
      message: user
        ? "Teacher created and login account linked."
        : "Teacher created. No matching teacher login account was found.",
      teacher,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// POST: Create a login account for an existing teacher (admin only)
router.post("/:id/account", requireRole("admin"), async (req, res) => {
  let createdUser;

  try {
    const { password } = req.body;

    if (!password || password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters long.",
      });
    }

    const teacher = await Teacher.findOne({
      teacherId: req.params.id,
    });

    if (!teacher) {
      return res.status(404).json({
        message: "Teacher not found.",
      });
    }

    if (teacher.user) {
      return res.status(409).json({
        message: "This teacher already has a linked login account.",
      });
    }

    const email = teacher.email.trim().toLowerCase();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        message:
          "An account with this email already exists. Resolve it through the admin before linking.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    createdUser = await User.create({
      name: teacher.name,
      email,
      password: hashedPassword,
      role: "teacher",
    });

    teacher.user = createdUser._id;
    await teacher.save();

    res.status(201).json({
      message: "Teacher login account created and linked successfully.",
      teacher: {
        teacherId: teacher.teacherId,
        name: teacher.name,
        email: teacher.email,
      },
    });
  } catch (error) {
    // Roll back the newly created account if linking the teacher fails.
    if (createdUser) {
      await User.findByIdAndDelete(createdUser._id).catch(() => {});
    }

    res.status(500).json({
      message: "Could not create the teacher account.",
    });
  }
});

// PUT: Update a teacher
router.put("/:id", requireRole("admin"), async (req, res) => {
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

// DELETE: Remove a teacher
router.delete("/:id", requireRole("admin"), async (req, res) => {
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
