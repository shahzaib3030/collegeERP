
import { useState, useEffect } from "react";
import {
  ClipboardCheck,
  CheckCircle,
  XCircle,
  Save,
  CalendarDays,
} from "lucide-react";

const API_URL = `${import.meta.env.VITE_API_URL}/attendance`;
const STUDENTS_URL = `${import.meta.env.VITE_API_URL}/students`;
const COURSES_URL = `${import.meta.env.VITE_API_URL}/courses`;

const departmentCodes = {
  "Computer Science": "CSE",
  "Information Technology": "IT",
  Mechanical: "ME",
  Electronics: "ECE",
};

const getAuthHeaders = (json = false) => ({
  ...(json ? { "Content-Type": "application/json" } : {}),
  Authorization: `Bearer ${sessionStorage.getItem("token") || ""}`,
});

async function readResponse(response, fallbackMessage) {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || data.error || fallbackMessage);
  }

  return data;
}

function getDepartmentName(department) {
  const departments = {
    CSE: "Computer Science",
    IT: "Information Technology",
    ME: "Mechanical",
    ECE: "Electronics",
  };

  return departments[department] || department || "—";
}

function getSemesterLabel(semester) {
  if (semester === undefined || semester === null || semester === "") {
    return "—";
  }

  const labels = [
    "1st",
    "2nd",
    "3rd",
    "4th",
    "5th",
    "6th",
    "7th",
    "8th",
  ];

  const number = Number.parseInt(semester, 10);

  if (Number.isInteger(number) && number >= 1 && number <= 8) {
    return labels[number - 1];
  }

  return semester;
}

function getToday() {
  const now = new Date();
  const localDate = new Date(
    now.getTime() - now.getTimezoneOffset() * 60000
  );

  return localDate.toISOString().slice(0, 10);
}

function AttendancePage({
  role,
  description,
  initialStudents = [],
  filters = [],
  extraColumns = [],
  getSaveMessage,
  getFooterLabel,
}) {
  const [filterValues, setFilterValues] = useState(() =>
    Object.fromEntries(
      filters.map(({ key, value }) => [
        key,
        key === "course" ? "" : value,
      ])
    )
  );

  const [date, setDate] = useState(
    () => localStorage.getItem("attendanceSelectedDate") || getToday()
  );
const getDefaultRange = () => {
  const today = getToday();

  return {
    start: `${today.slice(0, 7)}-01`,
    end: today,
  };
};

const [rangeStart, setRangeStart] = useState(() => {
  const defaults = getDefaultRange();
  return localStorage.getItem("attendanceRangeStart") || defaults.start;
});

const [rangeEnd, setRangeEnd] = useState(() => {
  const defaults = getDefaultRange();
  return localStorage.getItem("attendanceRangeEnd") || defaults.end;
});
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState(initialStudents);
  const [loading, setLoading] = useState(true);
  const [coursesLoading, setCoursesLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [courseError, setCourseError] = useState("");

  const isTeacher = role === "teacher";
  const selectedCourse = filterValues.course || "";
  const hasCourseFilter = filters.some(({ key }) => key === "course");

// This only shares the range for the teacher's Attendance page. It does not change how the Admin page works. remember to update the Admin page if you want to share the range there too.mtlb ki dahsboard mai bhi ye range kaam kare
useEffect(() => {
  if (!isTeacher) return;

  localStorage.setItem("attendanceRangeStart", rangeStart);
  localStorage.setItem("attendanceRangeEnd", rangeEnd);

  window.dispatchEvent(
    new CustomEvent("attendanceDateRangeChanged", {
      detail: {
        start: rangeStart,
        end: rangeEnd,
      },
    })
  );
}, [isTeacher, rangeStart, rangeEnd]);
  // Load active courses from the backend.
  useEffect(() => {
    if (!hasCourseFilter) return;

    let cancelled = false;

    async function loadCourses() {
      setCoursesLoading(true);
      setCourseError("");

      try {
        const response = await fetch(COURSES_URL, {
          headers: getAuthHeaders(),
        });

        const data = await readResponse(
          response,
          "Could not load courses."
        );

        const courseList = Array.isArray(data)
          ? data
          : data.courses;

        if (!Array.isArray(courseList)) {
          throw new Error("The server returned an unexpected course list.");
        }

        const activeCourses = courseList.filter(
          (course) => course.status === "Active"
        );

        if (cancelled) return;

        setCourses(activeCourses);

        // Keep the selection if it still exists; otherwise ask the user
        // to select a course instead of silently choosing the wrong one.
        setFilterValues((previous) => ({
          ...previous,
          course: activeCourses.some(
            (course) => course.name === previous.course
          )
            ? previous.course
            : "",
        }));
      } catch (error) {
        if (!cancelled) {
          setCourses([]);
          setCourseError(error.message || "Could not load courses.");
        }
      } finally {
        if (!cancelled) setCoursesLoading(false);
      }
    }

    loadCourses();

    return () => {
      cancelled = true;
    };
  }, [hasCourseFilter]);

  // Load students and attendance for the current filters.
  useEffect(() => {
    let cancelled = false;

    async function loadAttendance() {
      setLoading(true);
      setSaved(false);
      setErrorMessage("");

      try {
        const token = sessionStorage.getItem("token");

        if (!token) {
          throw new Error("Please log in again to continue.");
        }

        if (hasCourseFilter && !selectedCourse) {
          setStudents([]);
          setLoading(false);
          return;
        }

        const studentParams = new URLSearchParams();
        const selectedDepartment = filterValues.department;
        const selectedSemester = filterValues.semester;

        if (
          selectedDepartment &&
          !selectedDepartment.toLowerCase().includes("all")
        ) {
          studentParams.set(
            "department",
            departmentCodes[selectedDepartment] || selectedDepartment
          );
        }

        if (
          selectedSemester &&
          !selectedSemester.toLowerCase().includes("all")
        ) {
          const semesterNumber = Number.parseInt(selectedSemester, 10);

          if (!Number.isNaN(semesterNumber)) {
            studentParams.set("semester", String(semesterNumber));
          }
        }

        const attendanceParams = new URLSearchParams({ date });

        Object.entries(filterValues).forEach(([key, value]) => {
          if (value && !value.toLowerCase().includes("all")) {
            attendanceParams.set(key, value);
          }
        });

        const headers = getAuthHeaders();

     const [studentResponse, attendanceResponse] = await Promise.all([
  fetch(`${STUDENTS_URL}?${studentParams.toString()}`, {
    headers,
  }),
  fetch(`${API_URL}?${attendanceParams.toString()}`, {
    headers,
  }),
]);

        const [studentData, attendanceData] = await Promise.all([
          readResponse(studentResponse, "Failed to load students."),
          readResponse(attendanceResponse, "Failed to load attendance."),
        ]);

        const studentList = Array.isArray(studentData)
          ? studentData
          : studentData.students;

        const attendanceList = Array.isArray(attendanceData)
          ? attendanceData
          : attendanceData.attendance;

        if (!Array.isArray(studentList) || !Array.isArray(attendanceList)) {
          throw new Error("The server returned an unexpected response.");
        }

        if (cancelled) return;

        const attendanceById = new Map(
          attendanceList.map((record) => [
            String(
              record.studentId ??
                record.student?.studentId ??
                record.student?.id ??
                record.student?._id ??
                record.id
            ),
            record.present,
          ])
        );

       const selectedCourseData = courses.find(
  (course) => course.name === selectedCourse
);

const filteredStudentList =
  isTeacher && selectedCourseData
    ? studentList.filter((student) => {
        const normalizeDepartment = (department) => {
          const value = String(department || "")
            .trim()
            .toLowerCase();

          const aliases = {
            cse: "computer science",
            it: "information technology",
            ece: "electronics",
            me: "mechanical",
          };

          return aliases[value] || value;
        };

        const sameDepartment =
          normalizeDepartment(student.department) ===
          normalizeDepartment(selectedCourseData.department);

        const sameSemester =
          Number.parseInt(student.semester, 10) ===
          Number.parseInt(selectedCourseData.semester, 10);

        return sameDepartment && sameSemester;
      })
    : studentList;

const realStudents = filteredStudentList.map((student) => {
  const studentId = String(
    student.studentId ?? student.id ?? student._id
  );

  return {
    id: studentId,
    name: student.name || "Unnamed Student",
    department: getDepartmentName(student.department),
    semester: getSemesterLabel(student.semester),
    present: attendanceById.has(studentId)
      ? Boolean(attendanceById.get(studentId))
      : false,
  };
});

        setStudents(realStudents);
      } catch (error) {
        if (!cancelled) {
          console.error("Error loading attendance:", error);
          setStudents([]);
          setErrorMessage(error.message || "Could not load attendance.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadAttendance();

    return () => {
      cancelled = true;
    };
  }, [
    date,
    filterValues.department,
    filterValues.semester,
    filterValues.course,
    hasCourseFilter,
    selectedCourse,
  ]);

  const updateFilter = (key, value) => {
    setFilterValues((previous) => ({
      ...previous,
      [key]: value,
    }));

    setSaved(false);
    setErrorMessage("");
  };

  const toggleAttendance = (id) => {
    setStudents((previous) =>
      previous.map((student) =>
        student.id === id
          ? { ...student, present: !student.present }
          : student
      )
    );

    setSaved(false);
  };

  const markAllPresent = () => {
    setStudents((previous) =>
      previous.map((student) => ({ ...student, present: true }))
    );
    setSaved(false);
  };

  const markAllAbsent = () => {
    setStudents((previous) =>
      previous.map((student) => ({ ...student, present: false }))
    );
    setSaved(false);
  };

  const saveAttendance = async () => {
    if (hasCourseFilter && !selectedCourse) {
      setErrorMessage("Please select a course before saving attendance.");
      return;
    }

    if (students.length === 0) {
      setErrorMessage("There are no students to save.");
      return;
    }

    if (!sessionStorage.getItem("token")) {
      setErrorMessage("Please log in again to continue.");
      return;
    }

    setSaving(true);
    setErrorMessage("");

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          date,
          department: filterValues.department || "",
          semester: filterValues.semester || "",
          course: selectedCourse,
          students: students.map((student) => ({
            id: student.id,
            name: student.name,
            present: student.present,
          })),
        }),
      });

      await readResponse(response, "Failed to save attendance.");

      localStorage.setItem("attendanceSelectedDate", date);
      setSaved(true);

      window.dispatchEvent(
        new CustomEvent("attendanceUpdated", {
          detail: { date },
        })
      );

      alert(
        getSaveMessage
          ? getSaveMessage(date, filterValues)
          : `Attendance saved for ${date}`
      );
    } catch (error) {
      console.error("Error saving attendance:", error);
      setSaved(false);
      setErrorMessage(error.message || "Could not save attendance.");
    } finally {
      setSaving(false);
    }
  };

  const presentCount = students.filter(
    (student) => student.present
  ).length;

  const absentCount = students.length - presentCount;

  const attendancePercentage = students.length
    ? Math.round((presentCount / students.length) * 100)
    : 0;

  return (
    <div className="students-page">
      <div className="page-header">
        <div>
          <h1>Attendance</h1>
          <p>{description}</p>
        </div>
      </div>

      <div className="filters">
        {filters.map(({ key, options = [] }) => (
          <select
            key={key}
            value={filterValues[key] ?? ""}
            onChange={(event) => updateFilter(key, event.target.value)}
            disabled={key === "course" && coursesLoading}
            aria-label={`Filter by ${key}`}
          >
            {key === "course" ? (
              <>
                <option value="">
                  {coursesLoading ? "Loading courses..." : "Select course"}
                </option>
                {courses.map((course) => (
                  <option key={course._id || course.courseId || course.name} value={course.name}>
                    {course.name}
                  </option>
                ))}
              </>
            ) : (
              options.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))
            )}
          </select>
        ))}

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <CalendarDays size={18} />
          <input
            type="date"
            value={date}
            onChange={(event) => {
              const selectedDate = event.target.value;
              setDate(selectedDate);
              localStorage.setItem("attendanceSelectedDate", selectedDate);

              window.dispatchEvent(
                new CustomEvent("attendanceDateChanged", {
                  detail: { date: selectedDate },
                })
              );
            }}
          />
        </div>
      </div>

      {/* Dashboard attendance date range — teachers only */}
      {isTeacher && (
        <div
          style={{
            display: "flex",
            alignItems: "end",
            gap: "16px",
            flexWrap: "wrap",
            padding: "16px",
            marginBottom: "20px",
            background: "white",
            border: "1px solid #e5e7eb",
            borderRadius: "10px",
          }}
        >
          <div>
            <label
              htmlFor="attendance-range-start"
              style={{ display: "block", marginBottom: "6px" }}
            >
              Dashboard Average — From
            </label>
            <input
              id="attendance-range-start"
              type="date"
              value={rangeStart}
              max={rangeEnd || undefined}
              onChange={(event) => setRangeStart(event.target.value)}
              style={{ padding: "9px", borderRadius: "6px" }}
            />
          </div>

          <div>
            <label
              htmlFor="attendance-range-end"
              style={{ display: "block", marginBottom: "6px" }}
            >
              To
            </label>
            <input
              id="attendance-range-end"
              type="date"
              value={rangeEnd}
              min={rangeStart || undefined}
              onChange={(event) => setRangeEnd(event.target.value)}
              style={{ padding: "9px", borderRadius: "6px" }}
            />
          </div>

          <p style={{ margin: "0 0 8px", color: "#666", fontSize: "13px" }}>
            This range controls the Average Attendance on your dashboard.
            Your daily attendance date above remains separate.
          </p>
        </div>
      )}

      {courseError && (
        <div className="no-results" role="alert">
          {courseError}
        </div>
      )}

      {isTeacher && hasCourseFilter && !coursesLoading &&
        courses.length === 0 && !courseError && (
          <div className="no-results">
            No active courses were found. Ask the administrator to check the
            course list and your course assignment.
          </div>
        )}

      {errorMessage && (
        <div
          role="alert"
          style={{
            padding: "12px 16px",
            marginBottom: "20px",
            borderRadius: "8px",
            background: "#fff1f2",
            color: "#be123c",
            border: "1px solid #fecdd3",
          }}
        >
          {errorMessage}
        </div>
      )}

      <div
        style={{
          display: "flex",
          gap: "12px",
          flexWrap: "wrap",
          marginBottom: "20px",
        }}
      >
        <button
          className="add-btn"
          onClick={markAllPresent}
          disabled={loading || saving || students.length === 0}
        >
          <CheckCircle size={18} />
          Mark All Present
        </button>

        <button
          onClick={markAllAbsent}
          disabled={loading || saving || students.length === 0}
          style={{
            padding: "10px 16px",
            border: "1px solid #ddd",
            borderRadius: "8px",
            background: "white",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <XCircle size={18} />
          Mark All Absent
        </button>

        <button
          onClick={saveAttendance}
          disabled={loading || saving || students.length === 0}
          style={{
            padding: "10px 16px",
            border: "none",
            borderRadius: "8px",
            background: "#111827",
            color: "white",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <Save size={18} />
          {saving ? "Saving..." : "Save Attendance"}
        </button>
      </div>

      {saved && (
        <div
          role="status"
          style={{
            padding: "12px 16px",
            marginBottom: "20px",
            borderRadius: "8px",
            background: "#ecfdf3",
            color: "#15803d",
            border: "1px solid #bbf7d0",
            fontWeight: "500",
          }}
        >
          ✓ Attendance saved successfully for {date}
        </div>
      )}

      <div className="dashboard-cards">
        <div className="card">
          <ClipboardCheck size={25} />
          <div>
            <h3>Total Students</h3>
            <h2>{students.length}</h2>
          </div>
        </div>

        <div className="card">
          <CheckCircle size={25} />
          <div>
            <h3>Present</h3>
            <h2>{presentCount}</h2>
          </div>
        </div>

        <div className="card">
          <XCircle size={25} />
          <div>
            <h3>Absent</h3>
            <h2>{absentCount}</h2>
          </div>
        </div>

        <div className="card">
          <ClipboardCheck size={25} />
          <div>
            <h3>Attendance</h3>
            <h2>{attendancePercentage}%</h2>
          </div>
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Student ID</th>
              <th>Student Name</th>

              {extraColumns.map((column) => (
                <th key={column.key}>{column.heading}</th>
              ))}

              <th>{role === "admin" ? "Attendance" : "Status"}</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {!loading &&
              students.map((student) => (
                <tr key={student.id}>
                  <td>
                    <strong>{student.id}</strong>
                  </td>
                  <td>{student.name}</td>

                  {extraColumns.map((column) => (
                    <td key={column.key}>
                      {column.value(student, filterValues)}
                    </td>
                  ))}

                  <td>
                    <span
                      className={
                        student.present
                          ? "status active-status"
                          : "status inactive-status"
                      }
                    >
                      {student.present ? "Present" : "Absent"}
                    </span>
                  </td>

                  <td>
                    <button
                      className="add-btn"
                      disabled={saving || loading}
                      onClick={() => toggleAttendance(student.id)}
                    >
                      {student.present ? "Mark Absent" : "Mark Present"}
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>

        {loading && (
          <div className="no-results">Loading attendance...</div>
        )}

        {!loading && !errorMessage && hasCourseFilter && !selectedCourse && (
          <div className="no-results">
            Select a course to view its attendance.
          </div>
        )}

        {!loading && students.length === 0 && !(hasCourseFilter && !selectedCourse) && (
          <div className="no-results">
            No students found for the selected filters.
          </div>
        )}
      </div>

      <div className="table-footer">
        <span>
          {getFooterLabel
            ? getFooterLabel(date, filterValues)
            : `Attendance for: ${date}`}
        </span>

        <span>
          {presentCount} Present / {absentCount} Absent
        </span>
      </div>
    </div>
  );
}

export default AttendancePage;
