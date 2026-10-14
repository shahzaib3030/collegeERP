
const mongoose = require("mongoose");
const attendanceSchema = new mongoose.Schema(
  {
    studentId: {
      type: String,
      required: true,
      trim: true
    },
    studentName: {
      type: String,
      required: true,
      trim: true
    },
    date: {
      type: String,
      required: true
    },
    department: {
      type: String,
      default: ""
    },
    semester: {
      type: String,
      default: ""
    },
    course: {
      type: String,
      default: ""
    },
    present: {
      type: Boolean,
      required: true
    }
  },
  { timestamps: true }
);

attendanceSchema.index(
  {
    studentId: 1,
    date: 1,
    department: 1,
    semester: 1,
    course: 1
  },
  { unique: true }
);

module.exports = mongoose.model("Attendance", attendanceSchema);

