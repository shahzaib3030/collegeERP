
const express = require("express");
const router = express.Router();
const Notification = require("../models/Notification");

// GET NOTIFICATIONS
router.get("/", async (req, res) => {
  try {
    const filter = {};

    if (req.user.role === "student") {
      filter.target = { $in: ["All", "Students"] };
    }

    const notifications = await Notification.find(filter).sort({
      createdAt: -1,
    });

    return res.status(200).json(notifications);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// CREATE / PUBLISH NOTIFICATION
router.post("/", async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can publish notifications",
      });
    }

    const { title, message, target, type } = req.body;

    if (!title?.trim() || !message?.trim()) {
      return res.status(400).json({
        message: "Title and message are required",
      });
    }

    const notification = await Notification.create({
      title,
      message,
      target: target || "All",
      type: type || "General",
      createdBy: "Admin",
    });

    return res.status(201).json({
      message: "Notification published successfully",
      notification,
    });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
});

// MARK NOTIFICATION AS READ
router.patch("/:id/read", async (req, res) => {
  try {
    if (!["admin", "student"].includes(req.user.role)) {
      return res.status(403).json({
        message: "You are not allowed to mark notifications as read",
      });
    }

    const filter = { _id: req.params.id };

    if (req.user.role === "student") {
      filter.target = { $in: ["All", "Students"] };
    }

    const notification = await Notification.findOneAndUpdate(
      filter,
      { read: true },
      { new: true, runValidators: true }
    );

    if (!notification) {
      return res.status(404).json({
        message: "Notification not found",
      });
    }

    return res.status(200).json(notification);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// DELETE NOTIFICATION
router.delete("/:id", async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only admin can delete notifications",
      });
    }

    const notification = await Notification.findByIdAndDelete(
      req.params.id
    );

    if (!notification) {
      return res.status(404).json({
        message: "Notification not found",
      });
    }

    return res.status(200).json({
      message: "Notification deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
