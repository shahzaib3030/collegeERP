
const express = require("express");
const router = express.Router();
const Attendance = require("../models/Attendance");
const Student = require("../models/Student");



// Get active students for the attendance page
router.get("/students", async (req, res) => {
  try {
    const { department, semester } = req.query;

    const Student = require("../models/Student");

    const query = {
      $and: [
        {
          $or: [
            { status: "Active" },
            { status: { $exists: false } }
          ]
        }
      ]
    };

    if (department) {
      query.$and.push({
        department: {
          $regex: `^${department}$`,
          $options: "i"
        }
      });
    }

    
if (semester) {
  const semesterNumber = parseInt(semester, 10);

  if (!Number.isNaN(semesterNumber)) {
    query.$and.push({
      semester: semesterNumber
    });
  }
}

    const students = await Student.find(query).sort({ name: 1 });

    res.json(
      students.map((student) => ({
        id: student.studentId,
        name: student.name,
        department: student.department,
        semester: `${student.semester}${getOrdinal(student.semester)}`
      }))
    );
  } catch (error) {
    console.error("Error fetching attendance students:", error);
    res.status(500).json({
      message: "Failed to fetch students",
      error: error.message
    });
  }
});

function getOrdinal(number) {
  if (number % 100 >= 11 && number % 100 <= 13) return "th";

  switch (number % 10) {
    case 1: return "st";
    case 2: return "nd";
    case 3: return "rd";
    default: return "th";
  }
}
// GET attendance for a date and selected filters
router.get("/", async (req, res) => {
  try {
    const { date, department, semester, course } = req.query;

    const filter = {};

    if (date) filter.date = date;
    if (department) filter.department = department;
    if (semester) filter.semester = semester;
    if (course) filter.course = course;

    const records = await Attendance.find(filter).sort({
      studentName: 1
    });

    res.status(200).json(records);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch attendance",
      error: error.message
    });
  }
});

// SAVE attendance for a complete session
router.post("/", async (req, res) => {
  try {
    const { date, department, semester, course, students } = req.body;

    if (!date || !Array.isArray(students) || students.length === 0) {
      return res.status(400).json({
        message: "Date and attendance records are required"
      });
    }

    const records = await Promise.all(
      students.map(async (student) => {
        if (!student.id || !student.name || typeof student.present !== "boolean") {
          throw new Error("Each student needs an ID, name, and attendance status");
        }

        return Attendance.findOneAndUpdate(
          {
            studentId: student.id,
            date,
            department: department || "",
            semester: semester || "",
            course: course || ""
          },
          {
            $set: {
              studentName: student.name,
              present: student.present
            }
          },
          {
            upsert: true,
            new: true,
            runValidators: true,
            setDefaultsOnInsert: true
          }
        );
      })
    );

    res.status(200).json({
      message: "Attendance saved successfully",
      records
    });
  } catch (error) {
    res.status(400).json({
      message: "Failed to save attendance",
      error: error.message
    });
  }
});

module.exports = router;

