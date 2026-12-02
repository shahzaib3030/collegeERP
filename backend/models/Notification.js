
const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    target: {
      type: String,
      enum: ["All", "Students", "Teachers", "Administrators"],
      default: "All",
    },
    type: {
      type: String,
      enum: [
        "General",
        "Attendance",
        "Performance",
        "Exam",
        "Announcement",
      ],
      default: "General",
    },
    createdBy: {
      type: String,
      default: "Admin",
    },
    read: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Notification", notificationSchema);
