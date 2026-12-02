
const express = require("express");
const router = express.Router();
const Department = require("../models/Department");

// GET: Fetch all departments
router.get("/", async (req, res) => {
  try {
    const departments = await Department.find().sort({ createdAt: 1 });

    res.status(200).json(departments);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch departments",
      error: error.message,
    });
  }
});

// POST: Add a new department
router.post("/", async (req, res) => {
  try {
    const {
      id,
      departmentId,
      name,
      // code,
      head,
      students,
      courses,
      status,
    } = req.body;

    const department = await Department.create({
      departmentId: departmentId || id,
      name,
      // code,
      head,
      students,
      courses,
      status,
    });

    res.status(201).json({
      message: "Department created successfully",
      department,
    });
  } catch (error) {
    res.status(400).json({
      message: "Failed to create department",
      error: error.message,
    });
  }
});

// PUT: Update an existing department
router.put("/:id", async (req, res) => {
  try {
    const {
      id,
      departmentId,
      name,
      // code,
      head,
      students,
      courses,
      status,
    } = req.body;

    const updateData = {
      departmentId: departmentId || id || req.params.id,
      name,
      // code,
      head,
      students,
      courses,
      status,
    };

    // Remove undefined fields so omitted values are not overwritten
    Object.keys(updateData).forEach((key) => {
      if (updateData[key] === undefined) {
        delete updateData[key];
      }
    });

    const department = await Department.findOneAndUpdate(
      { departmentId: req.params.id },
      updateData,
      { new: true, runValidators: true }
    );

    if (!department) {
      return res.status(404).json({
        message: "Department not found",
      });
    }

    res.status(200).json({
      message: "Department updated successfully",
      department,
    });
  } catch (error) {
    res.status(400).json({
      message: "Failed to update department",
      error: error.message,
    });
  }
});

// DELETE: Delete a department
router.delete("/:id", async (req, res) => {
  try {
    const department = await Department.findOneAndDelete({
      departmentId: req.params.id,
    });

    if (!department) {
      return res.status(404).json({
        message: "Department not found",
      });
    }

    res.status(200).json({
      message: "Department deleted successfully",
      department,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete department",
      error: error.message,
    });
  }
});

module.exports = router;

