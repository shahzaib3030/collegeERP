
const express = require("express");
const router = express.Router();

const Performance = require("../models/Performance");
const Student = require("../models/Student");
const Teacher = require("../models/Teacher");
const Course = require("../models/Course");

// Generate a unique Performance ID.
async function generatePerformanceId() {
  let performanceId;

  do {
    performanceId = `PER${Date.now()}${Math.floor(
      Math.random() * 1000
    )}`;
  } while (await Performance.exists({ performanceId }));

  return performanceId;
}

// Find the Student record linked to the logged-in User.
async function getLoggedInStudent(userId) {
  return Student.findOne({
    user: userId,
    status: "Active",
  });
}

// Get courses and students assigned to the logged-in teacher.
async function getTeacherScope(userId) {
  const teacher = await Teacher.findOne({
    user: userId,
    status: "Active",
  });

  if (!teacher) return null;

  const normalize = (value) =>
    String(value || "").trim().toLowerCase();

  const getSemester = (value) => {
    const match = String(value || "").match(/\d+/);
    return match ? Number(match[0]) : null;
  };

  const allCourses = await Course.find({
    status: "Active",
  });

  const courses = allCourses.filter(
    (course) =>
      normalize(course.teacher) === normalize(teacher.name) ||
      normalize(course.teacher) === normalize(teacher.teacherId)
  );

  const students = await Student.find({
    status: "Active",
  });

  const assignments = courses.map((course) => ({
    courseName: course.name,
    semester: course.semester,
    studentIds: students
      .filter(
        (student) =>
          normalize(course.department) ===
            normalize(student.department) &&
          getSemester(course.semester) ===
            getSemester(student.semester)
      )
      .map((student) => student.studentId),
  }));

  return { assignments };
}

// Check whether a student-course-semester combination is assigned.
function isAssigned(scope, studentId, course, semester) {
  const normalize = (value) =>
    String(value || "").trim().toLowerCase();

  const getSemester = (value) => {
    const match = String(value || "").match(/\d+/);
    return match ? Number(match[0]) : null;
  };

  return scope.assignments.some(
    (assignment) =>
      normalize(assignment.courseName) === normalize(course) &&
      assignment.studentIds.includes(studentId) &&
      getSemester(assignment.semester) === getSemester(semester)
  );
}

// Build a database filter for the teacher's assigned combinations.
function getTeacherFilter(scope) {
  return {
    $or: scope.assignments
      .filter((assignment) => assignment.studentIds.length > 0)
      .map((assignment) => ({
        course: assignment.courseName,
        semester: assignment.semester,
        studentId: { $in: assignment.studentIds },
      })),
  };
}

// GET: Fetch performance records.
router.get("/", async (req, res) => {
  try {
    if (req.user.role === "student") {
      const student = await getLoggedInStudent(req.user.id);

      if (!student) {
        return res.status(404).json({
          message: "Student profile not found.",
        });
      }

      const records = await Performance.find({
        studentId: student.studentId,
      }).sort({ createdAt: -1 });

      return res.json(records);
    }

    if (req.user.role === "admin") {
      const records = await Performance.find().sort({
        createdAt: -1,
      });

      return res.json(records);
    }

    if (req.user.role === "teacher") {
      const scope = await getTeacherScope(req.user.id);

      if (!scope) {
        return res.status(403).json({
          message: "Your active teacher account was not found.",
        });
      }

      if (scope.assignments.length === 0) {
        return res.json([]);
      }

      const records = await Performance.find(
        getTeacherFilter(scope)
      ).sort({ createdAt: -1 });

      return res.json(records);
    }

    return res.status(403).json({
      message: "You are not authorized to view performance records.",
    });
  } catch (error) {
    console.error("Fetch performance error:", error);

    return res.status(500).json({
      message: "Failed to fetch performance records.",
      error: error.message,
    });
  }
});

// GET: Fetch one performance record.
router.get("/:id", async (req, res) => {
  try {
    let record;

    if (req.user.role === "student") {
      const student = await getLoggedInStudent(req.user.id);

      if (!student) {
        return res.status(404).json({
          message: "Student profile not found.",
        });
      }

      record = await Performance.findOne({
        _id: req.params.id,
        studentId: student.studentId,
      });
    } else if (req.user.role === "admin") {
      record = await Performance.findById(req.params.id);
    } else if (req.user.role === "teacher") {
      const scope = await getTeacherScope(req.user.id);

      if (!scope) {
        return res.status(403).json({
          message: "Your active teacher account was not found.",
        });
      }

      if (scope.assignments.length === 0) {
        return res.status(404).json({
          message: "Performance record not found.",
        });
      }

      record = await Performance.findOne({
        _id: req.params.id,
        ...getTeacherFilter(scope),
      });
    } else {
      return res.status(403).json({
        message: "You are not authorized to view this record.",
      });
    }

    if (!record) {
      return res.status(404).json({
        message: "Performance record not found.",
      });
    }

    return res.json(record);
  } catch (error) {
    console.error("Fetch performance record error:", error);

    return res.status(400).json({
      message: "Failed to fetch performance record.",
      error: error.message,
    });
  }
});

// POST: Add marks — Admin and Teacher only.
router.post("/", async (req, res) => {
  try {
    if (!["admin", "teacher"].includes(req.user.role)) {
      return res.status(403).json({
        message: "Students cannot add performance records.",
      });
    }

    const {
      studentId,
      studentName,
      course,
      semester,
      marks,
      totalMarks,
    } = req.body;

    if (
      !studentName?.trim() ||
      !course?.trim() ||
      !semester ||
      marks === undefined ||
      marks === "" ||
      totalMarks === undefined ||
      totalMarks === ""
    ) {
      return res.status(400).json({
        message: "Please fill all required fields.",
      });
    }

    const numericMarks = Number(marks);
    const numericTotal = Number(totalMarks);

    if (
      !Number.isFinite(numericMarks) ||
      !Number.isFinite(numericTotal) ||
      numericTotal <= 0 ||
      numericMarks < 0 ||
      numericMarks > numericTotal
    ) {
      return res.status(400).json({
        message: "Marks must be between 0 and total marks.",
      });
    }

    if (req.user.role === "teacher") {
      const scope = await getTeacherScope(req.user.id);

      if (!scope) {
        return res.status(403).json({
          message: "Your active teacher account was not found.",
        });
      }

      if (
        !studentId ||
        !isAssigned(scope, studentId, course, semester)
      ) {
        return res.status(403).json({
          message: "You can only add marks for students in your assigned courses.",
        });
      }
    }

    const record = await Performance.create({
      performanceId: await generatePerformanceId(),
      studentId: studentId || "",
      studentName: studentName.trim(),
      course: course.trim(),
      semester: String(semester).trim(),
      marks: numericMarks,
      totalMarks: numericTotal,
    });

    return res.status(201).json(record);
  } catch (error) {
    console.error("Add performance error:", error);

    return res.status(error.code === 11000 ? 409 : 500).json({
      message: "Failed to add performance record.",
      error: error.message,
    });
  }
});

// PUT: Update marks — Admin and Teacher only.
router.put("/:id", async (req, res) => {
  try {
    if (!["admin", "teacher"].includes(req.user.role)) {
      return res.status(403).json({
        message: "Students cannot update performance records.",
      });
    }

    const {
      studentId,
      studentName,
      course,
      semester,
      marks,
      totalMarks,
    } = req.body;

    if (
      !studentName?.trim() ||
      !course?.trim() ||
      !semester ||
      marks === undefined ||
      marks === "" ||
      totalMarks === undefined ||
      totalMarks === ""
    ) {
      return res.status(400).json({
        message: "Please fill all required fields.",
      });
    }

    const numericMarks = Number(marks);
    const numericTotal = Number(totalMarks);

    if (
      !Number.isFinite(numericMarks) ||
      !Number.isFinite(numericTotal) ||
      numericTotal <= 0 ||
      numericMarks < 0 ||
      numericMarks > numericTotal
    ) {
      return res.status(400).json({
        message: "Marks must be between 0 and total marks.",
      });
    }

    let record;

    if (req.user.role === "admin") {
      record = await Performance.findById(req.params.id);
    } else {
      const scope = await getTeacherScope(req.user.id);

      if (!scope) {
        return res.status(403).json({
          message: "Your active teacher account was not found.",
        });
      }

      record = await Performance.findOne({
        _id: req.params.id,
        ...getTeacherFilter(scope),
      });

      if (
        !isAssigned(scope, studentId, course, semester)
      ) {
        return res.status(403).json({
          message: "You can only update marks for students in your assigned courses.",
        });
      }
    }

    if (!record) {
      return res.status(404).json({
        message: "Performance record not found.",
      });
    }

    record.studentId = studentId || "";
    record.studentName = studentName.trim();
    record.course = course.trim();
    record.semester = String(semester).trim();
    record.marks = numericMarks;
    record.totalMarks = numericTotal;

    await record.save();

    return res.json(record);
  } catch (error) {
    console.error("Update performance error:", error);

    return res.status(500).json({
      message: "Failed to update performance record.",
      error: error.message,
    });
  }
});

// DELETE: Remove marks — Admin and Teacher only.
router.delete("/:id", async (req, res) => {
  try {
    if (!["admin", "teacher"].includes(req.user.role)) {
      return res.status(403).json({
        message: "Students cannot delete performance records.",
      });
    }

    let record;

    if (req.user.role === "admin") {
      record = await Performance.findByIdAndDelete(
        req.params.id
      );
    } else {
      const scope = await getTeacherScope(req.user.id);

      if (!scope) {
        return res.status(403).json({
          message: "Your active teacher account was not found.",
        });
      }

      record = await Performance.findOneAndDelete({
        _id: req.params.id,
        ...getTeacherFilter(scope),
      });
    }

    if (!record) {
      return res.status(404).json({
        message: "Performance record not found.",
      });
    }

    return res.json({
      message: "Performance record deleted successfully.",
    });
  } catch (error) {
    console.error("Delete performance error:", error);

    return res.status(500).json({
      message: "Failed to delete performance record.",
      error: error.message,
    });
  }
});

module.exports = router;
