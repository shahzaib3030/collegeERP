
const express = require("express");
const router = express.Router();

const Attendance = require("../models/Attendance");
const Student = require("../models/Student");
const Activity = require("../models/Activity");
const Teacher = require("../models/Teacher");
const Course = require("../models/Course");
const User = require("../models/User");

function normalizeDepartment(value) {
  const department = String(value ?? "").trim().toLowerCase();

  const aliases = {
    cse: "computer science",
    "computer science engineering": "computer science",
    it: "information technology",
    ece: "electronics",
    "electronics and communication": "electronics",
    me: "mechanical",
  };

  return aliases[department] || department;
}

function getSemesterNumber(value) {
  const match = String(value ?? "").match(/\d+/);
  return match ? Number(match[0]) : null;
}

// Find a course assigned to the logged-in teacher.
async function getAssignedCourse(userId, courseName) {
 const teacher = await Teacher.findOne({
  user: userId,
  status: "Active",
});

  if (!teacher) {
    return {
      error: "Your login account is not linked to a teacher record.",
    };
  }

  const courses = await Course.find({
    status: { $ne: "Inactive" },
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
    return {
      error: "This course is not assigned to your account.",
    };
  }

  return { teacher, course };
}

// GET active students for Admin and Teacher attendance.
router.get("/students", async (req, res) => {
  try {
    if (!["admin", "teacher"].includes(req.user.role)) {
      return res.status(403).json({
        message: "You are not authorized to view the student list.",
      });
    }

    const { department, semester } = req.query;

    let students = await Student.find({
      $or: [
        { status: "Active" },
        { status: { $exists: false } },
      ],
    }).sort({ name: 1 });

    if (department) {
      students = students.filter(
        (student) =>
          normalizeDepartment(student.department) ===
          normalizeDepartment(department)
      );
    }

    if (semester) {
      const semesterNumber = getSemesterNumber(semester);

      if (semesterNumber !== null) {
        students = students.filter(
          (student) =>
            getSemesterNumber(student.semester) === semesterNumber
        );
      }
    }

    // Teachers can only view students belonging to their assigned courses.
    if (req.user.role === "teacher") {
      const { teacher, courses } = await getAssignedTeacherCourses(
        req.user.id
      );

      if (!teacher) {
        return res.status(403).json({
          message: "Your teacher account is not linked to a teacher record.",
        });
      }

      students = students.filter((student) =>
        courses.some(
          (course) =>
            normalizeDepartment(course.department) ===
              normalizeDepartment(student.department) &&
            getSemesterNumber(course.semester) ===
              getSemesterNumber(student.semester)
        )
      );
    }

    return res.json(
      students.map((student) => ({
        id: student.studentId,
        name: student.name,
        department: student.department,
        semester: `${student.semester}${getOrdinal(student.semester)}`,
      }))
    );
  } catch (error) {
    console.error("Error fetching attendance students:", error);

    return res.status(500).json({
      message: "Failed to fetch students.",
    });
  }
});

async function getAssignedTeacherCourses(userId) {
  const teacher = await Teacher.findOne({
    user: userId,
    status: "Active",
  });

  if (!teacher) {
    return { teacher: null, courses: [] };
  }

  const allCourses = await Course.find({
    status: { $ne: "Inactive" },
  });

  const normalize = (value) =>
    String(value || "").trim().toLowerCase();

  const courses = allCourses.filter(
    (course) =>
      normalize(course.teacher) === normalize(teacher.name) ||
      normalize(course.teacher) === normalize(teacher.teacherId)
  );

  return { teacher, courses };
}

function getOrdinal(number) {
  if (number % 100 >= 11 && number % 100 <= 13) return "th";

  switch (number % 10) {
    case 1:
      return "st";
    case 2:
      return "nd";
    case 3:
      return "rd";
    default:
      return "th";
  }
}

// GET attendance records.
router.get("/", async (req, res) => {
  try {
    const { date, department, semester, course } = req.query;
    const filter = {};

    if (req.user.role === "student") {
      const student = await Student.findOne({
        user: req.user.id,
        status: "Active",
      });

      if (!student) {
        return res.status(404).json({
          message: "Student profile not found.",
        });
      }

      // A student can only access their own records.
      filter.studentId = student.studentId;

      if (date) {
        filter.date = date;
      }
    } else if (req.user.role === "teacher") {
      if (!course) {
        return res.status(400).json({
          message: "Select a course to view its attendance.",
        });
      }

      const assignment = await getAssignedCourse(
        req.user.id,
        course
      );

      if (assignment.error) {
        return res.status(403).json({
          message: assignment.error,
        });
      }

      filter.course = assignment.course.name;

      if (date) filter.date = date;
      if (department) filter.department = department;
      if (semester) filter.semester = semester;
    } else if (req.user.role === "admin") {
      if (date) filter.date = date;
      if (department) filter.department = department;
      if (semester) filter.semester = semester;
      if (course) filter.course = course;
    } else {
      return res.status(403).json({
        message: "You are not authorized to view attendance.",
      });
    }

    const records = await Attendance.find(filter).sort({
      studentName: 1,
    });

    return res.status(200).json(records);
  } catch (error) {
    console.error("Fetch attendance error:", error);

    return res.status(500).json({
      message: "Failed to fetch attendance.",
      error: error.message,
    });
  }
});

// Save attendance — Admin and Teacher only.
router.post("/", async (req, res) => {
  try {
    if (!["admin", "teacher"].includes(req.user.role)) {
      return res.status(403).json({
        message: "Students cannot modify attendance.",
      });
    }

    const { date, department, semester, course, students } = req.body;

    if (!date || !Array.isArray(students) || students.length === 0) {
      return res.status(400).json({
        message: "Date and attendance records are required.",
      });
    }

    let courseName = course || "";
    let departmentName = department || "";
    let semesterName = semester || "";

    if (req.user.role === "teacher") {
      if (!courseName) {
        return res.status(400).json({
          message: "A course is required to save attendance.",
        });
      }

      const assignment = await getAssignedCourse(
        req.user.id,
        courseName
      );

      if (assignment.error) {
        return res.status(403).json({
          message: assignment.error,
        });
      }

      courseName = assignment.course.name;
      departmentName = assignment.course.department;
      semesterName = assignment.course.semester;
    }

    const ids = students.map((student) => String(student.id || ""));
    const uniqueIds = new Set(ids);

    if (
      students.some(
        (student) =>
          !student.id ||
          !student.name ||
          typeof student.present !== "boolean"
      ) ||
      uniqueIds.size !== ids.length
    ) {
      return res.status(400).json({
        message: "Each student needs a unique ID, name, and attendance status.",
      });
    }

    const existingStudents = await Student.find({
      studentId: { $in: ids },
      status: { $ne: "Inactive" },
    });

const existingIds = new Set(
  existingStudents.map((student) => String(student.studentId).trim())
);

const invalidIds = [...new Set(ids)].filter(
  (id) => !existingIds.has(String(id).trim())
);

console.log("STUDENT IDs RECEIVED:", ids);
console.log("INVALID OR INACTIVE STUDENT IDs:", invalidIds);


    if (existingStudents.length !== uniqueIds.size) {
      return res.status(400).json({
        message: "One or more students are invalid or inactive.",
      });
    }

    // Verify teacher scope before saving.
    if (req.user.role === "teacher") {
      const assignedStudentIds = existingStudents
        .filter(
          (student) =>
            normalizeDepartment(student.department) ===
              normalizeDepartment(departmentName) &&
            getSemesterNumber(student.semester) ===
              getSemesterNumber(semesterName)
        )
        .map((student) => String(student.studentId));

      if (new Set(assignedStudentIds).size !== uniqueIds.size) {
        return res.status(403).json({
          message:
            "You can only mark students in your assigned course's department and semester.",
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
            course: courseName,
          },
          {
            $set: {
              studentName: student.name,
              present: student.present,
            },
          },
          {
            upsert: true,
            new: true,
            runValidators: true,
            setDefaultsOnInsert: true,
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
        performedBy,
      });
    } catch (activityError) {
      console.error(
        "Failed to create attendance activity:",
        activityError
      );
    }

    return res.status(200).json({
      message: "Attendance saved successfully.",
      records,
    });
  } catch (error) {
    console.error("Failed to save attendance:", error);

    return res.status(400).json({
      message: "Failed to save attendance.",
      error: error.message,
    });
  }
});

module.exports = router;
