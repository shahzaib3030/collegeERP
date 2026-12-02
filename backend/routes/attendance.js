
const express = require("express");
const router = express.Router();

const Attendance = require("../models/Attendance");
const Student = require("../models/Student");
const Activity = require("../models/Activity");
const Teacher = require("../models/Teacher");
const Course = require("../models/Course");
const User = require("../models/User");

// Find a course assigned to the logged-in teacher.
async function getAssignedCourse(userId, courseName) {
  const teacher = await Teacher.findOne({ user: userId });

  if (!teacher) {
    return { error: "Your login account is not linked to a teacher record." };
  }

  const courses = await Course.find({
    status: { $ne: "Inactive" }
  });

  const normalize = (value) =>
    String(value || "").trim().toLowerCase();

  const course = courses.find(
    (item) =>
      normalize(item.name) === normalize(courseName) &&
      (
        normalize(item.teacher) === normalize(teacher.name) ||
        normalize(item.teacher) === normalize(teacher.teacherId)
      )
  );

  if (!course) {
    return { error: "This course is not assigned to your account." };
  }

  return { teacher, course };
}

// Get active students.
router.get("/students", async (req, res) => {
  try {
    const { department, semester } = req.query;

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
        query.$and.push({ semester: semesterNumber });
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

// GET attendance records.
router.get("/", async (req, res) => {
  try {
    const { date, department, semester, course } = req.query;
    const filter = {};

    if (date) filter.date = date;
    if (department) filter.department = department;
    if (semester) filter.semester = semester;

    if (req.user.role === "teacher") {
      if (!course) {
        return res.status(400).json({
          message: "Select a course to view its attendance."
        });
      }

      const assignment = await getAssignedCourse(req.user.id, course);

      if (assignment.error) {
        return res.status(403).json({ message: assignment.error });
      }

      filter.course = assignment.course.name;
    } else if (course) {
      filter.course = course;
    }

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

// Save attendance.
router.post("/", async (req, res) => {
  try {
    const { date, department, semester, course, students } = req.body;

    if (!date || !Array.isArray(students) || students.length === 0) {
      return res.status(400).json({
        message: "Date and attendance records are required."
      });
    }

    let courseName = course || "";
    let departmentName = department || "";
    let semesterName = semester || "";

    if (req.user.role === "teacher") {
      if (!courseName) {
        return res.status(400).json({
          message: "A course is required to save attendance."
        });
      }

      const assignment = await getAssignedCourse(req.user.id, courseName);

      if (assignment.error) {
        return res.status(403).json({ message: assignment.error });
      }

      // Use the course's actual database values.
      courseName = assignment.course.name;
      departmentName = assignment.course.department;
      semesterName = assignment.course.semester;
    }

    // Validate every student before saving any records.
    const ids = students.map((student) => student.id);

    if (
      students.some(
        (student) =>
          !student.id ||
          !student.name ||
          typeof student.present !== "boolean"
      )
    ) {
      return res.status(400).json({
        message: "Each student needs an ID, name, and attendance status."
      });
    }

    const existingStudents = await Student.find({
      studentId: { $in: ids },
      status: { $ne: "Inactive" }
    });

    if (existingStudents.length !== new Set(ids).size) {
      return res.status(400).json({
        message: "One or more students are invalid or inactive."
      });
    }

    if (req.user.role === "teacher") {
      const assignedStudentIds = await Student.find({
        department: {
          $regex: `^${departmentName}$`,
          $options: "i"
        },
        semester: parseInt(semesterName, 10),
        studentId: { $in: ids },
        status: { $ne: "Inactive" }
      }).distinct("studentId");

      if (assignedStudentIds.length !== new Set(ids).size) {
        return res.status(403).json({
          message: "You can only mark students in your assigned course's department and semester."
        });
      }
    }

    const records = await Promise.all(
      students.map((student) =>
        Attendance.findOneAndUpdate(
          {
            studentId: student.id,
            date,
            department: departmentName,
            semester: semesterName,
            course: courseName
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
        )
      )
    );

    const presentCount = students.filter(
      (student) => student.present
    ).length;

    const absentCount = students.length - presentCount;

    let performedBy = "Admin";

    if (req.user.role === "teacher") {
      const user = await User.findById(req.user.id).select("name");

      performedBy = user ? user.name : "Teacher";
    }

    try {
      await Activity.create({
        action: "Attendance Recorded",
        description:
          `Attendance saved for ${departmentName || "all departments"} on ${date}. ` +
          `${presentCount} present, ${absentCount} absent` +
          `${semesterName ? `, Semester: ${semesterName}` : ""}` +
          `${courseName ? `, Course: ${courseName}` : ""}.`,
        category: "attendance",
        performedBy
      });
    } catch (activityError) {
      console.error("Failed to create attendance activity:", activityError);
    }

    res.status(200).json({
      message: "Attendance saved successfully.",
      records
    });
  } catch (error) {
    console.error("Failed to save attendance:", error);

    res.status(400).json({
      message: "Failed to save attendance",
      error: error.message
    });
  }
});

module.exports = router;
