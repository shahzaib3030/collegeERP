
const express = require("express");
const Student = require("../models/Student");
const Teacher = require("../models/Teacher");
const Course = require("../models/Course");

const router = express.Router();

function getSemesterNumber(value) {
  const match = String(value ?? "").match(/\d+/);
  return match ? Number(match[0]) : null;
}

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

async function getTeacherCourses(userId) {
  const teacher = await Teacher.findOne({
    user: userId,
    status: "Active",
  });

  if (!teacher) {
    return { teacher: null, courses: [] };
  }

  const courses = await Course.find({
    teacher: teacher.name,
    status: "Active",
  });

  return { teacher, courses };
}

function teacherCanManageStudent(teacher, courses, student) {
  if (!teacher || !courses.length) return false;

  return courses.some((course) => {
    return (
      normalizeDepartment(course.department) ===
        normalizeDepartment(student.department) &&
      getSemesterNumber(course.semester) ===
        getSemesterNumber(student.semester) &&
      normalizeDepartment(teacher.department) ===
        normalizeDepartment(course.department)
    );
  });
}

// GET students
// Admins can view all students.
// Teachers can view students in their assigned departments and semesters.
router.get("/", async (req, res) => {
  console.log("STUDENTS ROUTE HIT");
console.log("USER:", req.user);
  try {
    if (req.user.role === "admin") {
      const students = await Student.find().sort({ createdAt: -1 });
      return res.json(students);
    }

    if (req.user.role === "teacher") {
      const { teacher, courses } = await getTeacherCourses(req.user.id);

      if (!teacher) {
        return res.status(403).json({
          message: "Your teacher account is not linked to a teacher record.",
        });
      }

      if (courses.length === 0) {
        return res.json([]);
      }

      const validSemesters = [
        ...new Set(
          courses
            .map((course) => getSemesterNumber(course.semester))
            .filter((semester) => semester !== null)
        ),
      ];

      const students = await Student.find({
  semester: { $in: validSemesters },
}).sort({ createdAt: -1 });

const visibleStudents = students.filter((student) =>
  teacherCanManageStudent(teacher, courses, student)
);

return res.json(visibleStudents);
    }

    return res.status(403).json({
      message: "You are not authorized to view students.",
    });
  } catch (error) {
    console.error("Fetch students error:", error.message);

    return res.status(500).json({
      message: "Failed to fetch students.",
    });
  }
});

// GET teacher course options
router.get("/teacher-options", async (req, res) => {
  try {
   if (req.user.role === "teacher") {
  const { teacher, courses } = await getTeacherCourses(req.user.id);

  if (!teacher) {
    return res.status(403).json({
      message: "Your teacher account is not linked to a teacher record.",
    });
  }

  // if (!teacherCanManageStudent(teacher, courses, newStudent)) {
  //   return res.status(403).json({
  //     message: "You cannot add students to this department or semester.",
  //   });
  // }
} else if (req.user.role !== "admin") {
  return res.status(403).json({
    message: "You are not authorized to add students.",
  });
}

    const { teacher, courses } = await getTeacherCourses(req.user.id);
console.log("Logged-in user:", req.user);
console.log("Teacher found:", teacher);
console.log("Courses found:", courses);
    if (!teacher) {
      return res.status(403).json({
        message: "Your teacher account is not linked to a teacher record.",
      });
    }

    return res.json({
      courses: courses.map((course) => ({
        name: course.name,
        department: course.department,
        semester: course.semester,
      })),
    });
  } 
catch (error) {
  console.error("TEACHER OPTIONS ERROR:", error);

  return res.status(500).json({
    message: "Failed to load your assigned courses.",
  });
}
});

// ADD a student
router.post("/", async (req, res) => {
  try {
    const { name, studentId, email, department, semester } = req.body;

    if (
      typeof name !== "string" ||
      typeof studentId !== "string" ||
      typeof department !== "string" ||
      !name.trim() ||
      !studentId.trim() ||
      !department.trim() ||
      semester === undefined ||
      semester === null ||
      semester === ""
    ) {
      return res.status(400).json({
        message: "Name, student ID, department, and semester are required.",
      });
    }

    const semesterNumber = getSemesterNumber(semester);

    if (
      !semesterNumber ||
      semesterNumber < 1 ||
      semesterNumber > 12
    ) {
      return res.status(400).json({
        message: "Enter a valid semester.",
      });
    }

    if (
      email !== undefined &&
      email !== null &&
      String(email).trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())
    ) {
      return res.status(400).json({
        message: "Enter a valid email address.",
      });
    }

    const newStudent = {
      name: name.trim(),
      studentId: studentId.trim(),
      department: department.trim(),
      semester: semesterNumber,
      status: "Active",
    };

    if (email && String(email).trim()) {
      newStudent.email = String(email).trim().toLowerCase();
    }

    if (req.user.role === "teacher") {
      const { teacher, courses } = await getTeacherCourses(req.user.id);
console.log("Logged in ID:", req.user.id);
console.log("Logged in role:", req.user.role);
      if (!teacher) {
        return res.status(403).json({
          message: "Your teacher account is not linked to a teacher record.",
        });
      }

      console.log("Teacher department:", teacher.department);
console.log("Teacher name:", teacher.name);
console.log("Assigned courses:", courses.map((course) => ({
  name: course.name,
  teacher: course.teacher,
  department: course.department,
  semester: course.semester,
  status: course.status,
})));
console.log("New student:", {
  department: newStudent.department,
  semester: newStudent.semester,
});

function teacherCanManageStudent(teacher, courses, student) {
  if (!teacher || !courses.length) return false;

  return courses.some((course) => {
    const teacherDepartment = normalizeDepartment(teacher.department);
    const courseDepartment = normalizeDepartment(course.department);
    const studentDepartment = normalizeDepartment(student.department);

    const teacherSemester = getSemesterNumber(course.semester);
    const studentSemester = getSemesterNumber(student.semester);

    return (
      teacherDepartment === courseDepartment &&
      studentDepartment === courseDepartment &&
      studentSemester === teacherSemester &&
      course.status === "Active"
    );
  });
}
    } else if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "You are not authorized to add students.",
      });
    }

    const student = await Student.create(newStudent);

    return res.status(201).json({
      message: "Student added successfully.",
      student,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This student ID already exists.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: error.message,
      });
    }

    console.error("Add student error:", error.message);

    return res.status(500).json({
      message: "Failed to add student.",
    });
  }
});
// UPDATE a student — Admin or authorized Teacher
router.put("/:id", async (req, res) => {
  try {
    const { name, email } = req.body;
    const updates = {};

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          message: "Student name is required.",
        });
      }

      updates.name = name.trim();
    }

    if (email !== undefined) {
      if (
        email &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
      ) {
        return res.status(400).json({
          message: "Enter a valid email address.",
        });
      }

      updates.email = email.trim().toLowerCase();
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "No valid fields provided for update.",
      });
    }

    const student = await Student.findOne({
      studentId: req.params.id,
    });

    if (!student) {
      return res.status(404).json({
        message: "Student not found.",
      });
    }

    if (req.user.role === "teacher") {
      const { teacher, courses } = await getTeacherCourses(req.user.id);

      if (!teacherCanManageStudent(teacher, courses, student)) {
        return res.status(403).json({
          message: "You cannot edit this student.",
        });
      }
    } else if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "You are not authorized to update students.",
      });
    }

    Object.assign(student, updates);
    await student.save();

    return res.json({
      message: "Student updated successfully.",
      student,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: error.message,
      });
    }

    console.error("Update student error:", error.message);

    return res.status(500).json({
      message: "Failed to update student.",
    });
  }
});

// DELETE a student — Admin or authorized Teacher
router.delete("/:id", async (req, res) => {
  try {
    const student = await Student.findOne({
      studentId: req.params.id,
    });

    if (!student) {
      return res.status(404).json({
        message: "Student not found.",
      });
    }

    if (req.user.role === "teacher") {
      const { teacher, courses } = await getTeacherCourses(req.user.id);

      if (!teacher || !teacherCanManageStudent(teacher, courses, student)) {
        return res.status(403).json({
          message: "You cannot delete this student.",
        });
      }
    } else if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "You are not authorized to delete students.",
      });
    }

    student.status = "Inactive";
    await student.save();

    return res.json({
      message: "Student deleted successfully.",
    });
  } catch (error) {
    console.error("Delete student error:", error.message);

    return res.status(500).json({
      message: "Failed to delete student.",
    });
  }
});

// DELETE a student by student ID — Admin only
router.delete("/:id", async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only administrators can delete student records.",
      });
    }

    const student = await Student.findOneAndDelete({
      studentId: req.params.id,
    });

    if (!student) {
      return res.status(404).json({
        message: "Student not found.",
      });
    }

    return res.json({
      message: "Student deleted successfully.",
    });
  } catch (error) {
    console.error("Delete student error:", error.message);

    return res.status(500).json({
      message: "Failed to delete student.",
    });
  }
});

module.exports = router;
