
const express = require("express");
const router = express.Router();
const Activity = require("../models/Activity");

// Get the latest 10 activities
router.get("/", async (req, res) => {
  try {
    const activities = await Activity.find()
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      success: true,
      activities,
    });
  } catch (error) {
    console.error("Fetch activities error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch activities",
    });
  }
});

// Record a new activity
router.post("/", async (req, res) => {
  try {
    const { action, description, category, performedBy } = req.body;

    if (!action?.trim() || !description?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Action and description are required",
      });
    }

    const activity = await Activity.create({
      action,
      description,
      category,
      performedBy: performedBy || "Admin",
    });

    res.status(201).json({
      success: true,
      activity,
    });
  } catch (error) {
    console.error("Create activity error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to record activity",
    });
  }
});

module.exports = router;
