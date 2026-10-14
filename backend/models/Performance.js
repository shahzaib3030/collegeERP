
const mongoose = require("mongoose");

const performanceSchema = new mongoose.Schema(
  {
    performanceId: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    studentId: {
      type: String,
      default: "",
      trim: true
    },
    studentName: {
      type: String,
      required: true,
      trim: true
    },
    course: {
      type: String,
      required: true,
      trim: true
    },
    semester: {
      type: String,
      required: true
    },
    marks: {
      type: Number,
      required: true,
      min: 0
    },
    totalMarks: {
      type: Number,
      required: true,
      min: 1
    }
  },
  { timestamps: true }
);
performanceSchema.path("marks").validate(function (marks) {
  return marks <= this.totalMarks;
}, "Marks cannot exceed total marks");

module.exports = mongoose.model("Performance", performanceSchema);