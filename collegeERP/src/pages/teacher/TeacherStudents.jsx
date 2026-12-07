
import { useEffect, useMemo, useState } from "react";
import Layout from "../../components/Layout";
import { Search, Eye, Users, UserPlus, X } from "lucide-react";

const API_URL = `${import.meta.env.VITE_API_URL}`;

function getAuthHeaders() {
  const token = sessionStorage.getItem("token");

  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

function getDepartmentKey(department) {
  const value = String(department || "").trim().toLowerCase();

  const aliases = {
    cse: "computer science",
    "computer science engineering": "computer science",
    it: "information technology",
    ece: "electronics",
    "electronics and communication": "electronics",
    me: "mechanical",
  };

  return aliases[value] || value;
}

function getSemesterNumber(semester) {
  const match = String(semester ?? "").match(/\d+/);
  return match ? Number(match[0]) : 0;
}

function getSemesterLabel(semester) {
  const number = getSemesterNumber(semester);

  if (!number) return "N/A";

  const suffix =
    number % 100 >= 11 && number % 100 <= 13
      ? "th"
      : number % 10 === 1
        ? "st"
        : number % 10 === 2
          ? "nd"
          : number % 10 === 3
            ? "rd"
            : "th";

  return `${number}${suffix}`;
}

const initialForm = {
  name: "",
  studentId: "",
  email: "",
  courseIndex: "",
};

function TeacherStudents() {
  const [search, setSearch] = useState("");
  const [semester, setSemester] = useState("All");
  const [viewStudent, setViewStudent] = useState(null);
  const [editingStudent, setEditingStudent] = useState(null);
  const [editForm, setEditForm] = useState({ name: "", email: "" });
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState("");

  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
const [deletingStudentId, setDeletingStudentId] = useState(null);
  useEffect(() => {
    let cancelled = false;

    async function loadStudents() {
      setLoading(true);
      setError("");

      try {
        const headers = getAuthHeaders();

        const [coursesResponse, studentsResponse, optionsResponse] =
          await Promise.all([
            fetch(`${API_URL}/courses`, { headers }),
            fetch(`${API_URL}/students`, { headers }),
            fetch(`${API_URL}/students/teacher-options`, { headers }),
          ]);

        if (!studentsResponse.ok) {
          throw new Error("Could not load students. Please log in again.");
        }

        if (!optionsResponse.ok) {
          const result = await optionsResponse.json().catch(() => ({}));
          throw new Error(
            result.message || "Could not load your assigned courses."
          );
        }

        const studentsResult = await studentsResponse.json();
        const optionsResult = await optionsResponse.json();

        const studentList = Array.isArray(studentsResult)
          ? studentsResult
          : studentsResult.students || studentsResult.data || [];

        const assignedCourses = Array.isArray(optionsResult.courses)
          ? optionsResult.courses
          : [];

        if (cancelled) return;

        setCourses(assignedCourses);

        // Students are already filtered by the backend permissions.
        const visibleStudents = studentList.filter(
          (student) => student.status !== "Inactive"
        );

        // Use only assigned courses for attendance and course display.
        const attendanceResults = await Promise.all(
          assignedCourses.map(async (course) => {
            try {
              const response = await fetch(
                `${API_URL}/attendance?course=${encodeURIComponent(
                  course.name
                )}`,
                { headers: getAuthHeaders() }
              );

              if (!response.ok) return [];

              const records = await response.json();
              return Array.isArray(records) ? records : [];
            } catch {
              return [];
            }
          })
        );

        if (cancelled) return;

        const attendanceStats = new Map();

        attendanceResults.flat().forEach((record) => {
          const id = String(record.studentId || "");
          if (!id) return;

          if (!attendanceStats.has(id)) {
            attendanceStats.set(id, { present: 0, total: 0 });
          }

          const stats = attendanceStats.get(id);
          stats.total += 1;

          if (record.present === true) {
            stats.present += 1;
          }
        });

        const mappedStudents = visibleStudents.map((student) => {
          const studentId = String(
            student.studentId ?? student.id ?? student._id
          );

          const studentCourses = assignedCourses
            .filter(
              (course) =>
                getDepartmentKey(course.department) ===
                  getDepartmentKey(student.department) &&
                getSemesterNumber(course.semester) ===
                  getSemesterNumber(student.semester)
            )
            .map((course) => course.name);

          const stats = attendanceStats.get(studentId);

          return {
            id: studentId,
            name: student.name || "Unnamed Student",
            email: student.email || "Not provided",
            department: student.department || "N/A",
            semester: getSemesterLabel(student.semester),
            course: studentCourses.join(", ") || "N/A",
            attendance:
              stats && stats.total > 0
                ? Math.round((stats.present / stats.total) * 100)
                : null,
            // marks: null,
            status: student.status || "Active",
          };
        });

        setStudents(mappedStudents);

        // Report course API issues in the console without blocking the page.
        if (coursesResponse.ok) {
          const courseResult = await coursesResponse.json();
          if (!Array.isArray(courseResult) && !courseResult.courses) {
            console.warn("Unexpected courses API response.");
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Failed to load students.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadStudents();

    return () => {
      cancelled = true;
    };
  }, []);

  const semesterOptions = useMemo(() => {
    const values = [
      ...new Set(students.map((student) => student.semester)),
    ];

    return values.sort(
      (a, b) => getSemesterNumber(a) - getSemesterNumber(b)
    );
  }, [students]);

  const filteredStudents = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return students.filter((student) => {
      const matchesSearch =
        student.name.toLowerCase().includes(searchValue) ||
        student.id.toLowerCase().includes(searchValue);

      const matchesSemester =
        semester === "All" || student.semester === semester;

      return matchesSearch && matchesSemester;
    });
  }, [students, search, semester]);

  const semesterCount = (value) =>
    students.filter((student) => student.semester === value).length;

  const averageAttendance = useMemo(() => {
    const available = students.filter(
      (student) => student.attendance !== null
    );

    if (!available.length) return null;

    return Math.round(
      available.reduce(
        (total, student) => total + student.attendance,
        0
      ) / available.length
    );
  }, [students]);

  function closeAddForm() {
    if (saving) return;

    setShowAddForm(false);
    setForm(initialForm);
    setFormError("");
  }

  async function handleAddStudent(event) {
    event.preventDefault();
    setFormError("");
    setSuccessMessage("");

    const selectedCourse = courses[Number(form.courseIndex)];

    if (!selectedCourse) {
      setFormError("Please select one of your assigned courses.");
      return;
    }

    if (!form.name.trim() || !form.studentId.trim()) {
      setFormError("Student name and student ID are required.");
      return;
    }

    if (
      form.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      setFormError("Please enter a valid email address.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(`${API_URL}/students`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          name: form.name.trim(),
          studentId: form.studentId.trim(),
          email: form.email.trim(),
          department: selectedCourse.department,
          semester: getSemesterNumber(selectedCourse.semester),
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.message || "Could not add student.");
      }

      const savedStudent = result.student;

      if (!savedStudent) {
        throw new Error(
          "The server saved the request but did not return the student record. Refresh the page to verify."
        );
      }

      const newStudent = {
        id: String(savedStudent.studentId),
        name: savedStudent.name,
        email: savedStudent.email || "Not provided",
        department: savedStudent.department,
        semester: getSemesterLabel(savedStudent.semester),
        course: selectedCourse.name,
        attendance: null,
        marks: null,
        status: savedStudent.status || "Active",
      };

      setStudents((previous) => {
        // Avoid duplicate rows if the server response is repeated.
        if (previous.some((student) => student.id === newStudent.id)) {
          return previous;
        }

        return [...previous, newStudent];
      });

      setSuccessMessage(
        `${savedStudent.name} was added successfully.`
      );
      setForm(initialForm);
      setShowAddForm(false);
    } catch (err) {
      setFormError(err.message || "Failed to add student.");
    } finally {
      setSaving(false);
    }
  }

  function openEditStudent(student) {
    setEditingStudent(student);
    setEditForm({
      name: student.name,
      email: student.email === "Not provided" ? "" : student.email,
    });
    setEditError("");
  }

  async function handleEditStudent(event) {
    event.preventDefault();
    setEditError("");
    setSuccessMessage("");

    if (!editingStudent) return;

    if (!editForm.name.trim()) {
      setEditError("Student name is required.");
      return;
    }

    if (
      editForm.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editForm.email.trim())
    ) {
      setEditError("Please enter a valid email address.");
      return;
    }

    setEditSaving(true);

    try {
      const response = await fetch(
        `${API_URL}/students/${encodeURIComponent(editingStudent.id)}`,
        {
          method: "PUT",
          headers: getAuthHeaders(),
          body: JSON.stringify({
            name: editForm.name.trim(),
            email: editForm.email.trim(),
          }),
        }
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.message || "Could not update student.");
      }

      if (!result.student) {
        throw new Error("The server did not return the updated student.");
      }

      setStudents((previous) =>
        previous.map((student) =>
          student.id === editingStudent.id
            ? {
                ...student,
                name: result.student.name,
                email: result.student.email || "Not provided",
              }
            : student
        )
      );

      setSuccessMessage("Student updated successfully.");
      setEditingStudent(null);
    } catch (error) {
      setEditError(error.message || "Failed to update student.");
    } finally {
      setEditSaving(false);
    }
  }

  function closeEditStudent() {
    if (editSaving) return;
    setEditingStudent(null);
    setEditError("");
  }

async function handleDeleteStudent(student) {
  const confirmed = window.confirm(
    `Are you sure you want to delete ${student.name}?`
  );

  if (!confirmed) return;

  setDeletingStudentId(student.id);

  try {
    const response = await fetch(
      `${API_URL}/students/${encodeURIComponent(student.id)}`,
      {
        method: "DELETE",
        headers: getAuthHeaders(),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Could not delete student.");
    }

    setStudents((previous) =>
      previous.filter((item) => item.id !== student.id)
    );

    setSuccessMessage(`${student.name} deleted successfully.`);
  } catch (error) {
    window.alert(error.message);
  } finally {
    setDeletingStudentId(null);
  }
}

async function handleDeleteStudent(student) {
  const confirmed = window.confirm(
    `Are you sure you want to delete ${student.name}?`
  );

  if (!confirmed) return;

  setDeletingStudentId(student.id);

  try {
    const response = await fetch(
      `${API_URL}/students/${encodeURIComponent(student.id)}`,
      {
        method: "DELETE",
        headers: getAuthHeaders(),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Could not delete student.");
    }

    setStudents((previous) =>
      previous.filter((item) => item.id !== student.id)
    );

    setSuccessMessage(`${student.name} deleted successfully.`);
  } catch (error) {
    window.alert(error.message);
  } finally {
    setDeletingStudentId(null);
  }
}

  const buttonStyle = {
    padding: "10px 14px",
    border: "none",
    borderRadius: "7px",
    background: "#f4a261",
    color: "#ffffff",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    fontWeight: 600,
  };

  const inputStyle = {
    width: "100%",
    boxSizing: "border-box",
    padding: "11px 12px",
    border: "1px solid #d1d5db",
    borderRadius: "7px",
    background: "#ffffff",
    color: "#111827",
    fontSize: "14px",
  };

  return (
    <Layout role="teacher">
      <div className="students-page">
        <div
          className="page-header"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "16px",
            flexWrap: "wrap",
          }}
        >
          <div>
            <h1>Students</h1>
            <p>View students enrolled in your assigned classes.</p>
          </div>

          <button
            type="button"
            style={buttonStyle}
            onClick={() => {
              setFormError("");
              setSuccessMessage("");
              setShowAddForm(true);
            }}
           disabled={false}
            title={
              courses.length === 0
                ? "No active assigned courses are available."
                : "Add a student"
            }
          >
            <UserPlus size={18} />
            Add Student
          </button>
        </div>

        {successMessage && (
          <div
            role="status"
            style={{
              margin: "12px 0",
              padding: "12px 14px",
              borderRadius: "7px",
              background: "#ecfdf5",
              color: "#166534",
              border: "1px solid #bbf7d0",
            }}
          >
            {successMessage}
            <button
              type="button"
              onClick={() => setSuccessMessage("")}
              style={{
                float: "right",
                border: "none",
                background: "transparent",
                cursor: "pointer",
                color: "inherit",
              }}
              aria-label="Dismiss message"
            >
              ×
            </button>
          </div>
        )}

        <div className="dashboard-cards">
          <div className="card">
            <Users size={25} />
            <div>
              <h3>Total Students</h3>
              <h2>{loading ? "..." : students.length}</h2>
            </div>
          </div>

         
          <div className="card">
            <Users size={25} />
            <div>
              <h3>Average Attendance</h3>
              <h2>
                {loading
                  ? "..."
                  : averageAttendance === null
                    ? "—"
                    : `${averageAttendance}%`}
              </h2>
            </div>
          </div>
        </div>

        <div className="filters">
          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search by name or ID..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={semester}
            onChange={(event) => setSemester(event.target.value)}
          >
            <option value="All">All Semesters</option>
            {semesterOptions.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <div className="no-results" role="alert">
            {error}
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{ marginLeft: "12px" }}
            >
              Retry
            </button>
          </div>
        )}

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Student</th>
                <th>Semester</th>
                <th>Course</th>
                <th>Attendance</th>
                
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {!loading &&
                !error &&
                filteredStudents.map((student) => (
                  <tr key={student.id}>
                    <td>
                      <strong>{student.id}</strong>
                    </td>

                    <td>
                      <div className="student-info">
                        <div className="student-avatar">
                          {student.name.charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <strong>{student.name}</strong>
                          <span>{student.email}</span>
                        </div>
                      </div>
                    </td>

                    <td>{student.semester}</td>
                    <td>{student.course}</td>

                    <td>
                      {student.attendance === null ? (
                        "—"
                      ) : (
                        <span
                          className={
                            student.attendance >= 75
                              ? "status active-status"
                              : "status inactive-status"
                          }
                        >
                          {student.attendance}%
                        </span>
                      )}
                    </td>

                    {/* <td>
                      {student.marks === null
                        ? "—"
                        : `${student.marks}/100`}
                    </td> */}

                    <td>
                      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                        <button
                          type="button"
                          title="View Student"
                          onClick={() => setViewStudent(student)}
                          style={{
                            padding: "8px 12px",
                            border: "1px solid #ddd",
                            borderRadius: "7px",
                            background: "white",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                          }}
                        >
                          <Eye size={16} />
                          View
                        </button>

                        <button
                          type="button"
                          title="Edit Student"
                          onClick={() => openEditStudent(student)}
                          style={{
                            padding: "8px 12px",
                            border: "1px solid #ddd",
                            borderRadius: "7px",
                            background: "white",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                          }}
                        >
    
                          Edit
                        </button>
                        <button
  type="button"
  title="Delete Student"
  onClick={() => handleDeleteStudent(student)}
  disabled={deletingStudentId === student.id}
  style={{
    padding: "8px 12px",
    border: "1px solid #fecaca",
    borderRadius: "7px",
    background: "white",
    color: "#dc2626",
    cursor: "pointer",
  }}
>
  {deletingStudentId === student.id ? "Deleting..." : "Delete"}
</button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>

          {loading && (
            <div className="no-results">Loading students...</div>
          )}

          {!loading && !error && filteredStudents.length === 0 && (
            <div className="no-results">
              No students found for your assigned courses.
            </div>
          )}
        </div>

        <div className="table-footer">
          <span>
            Showing {filteredStudents.length} of {students.length} students
          </span>
        </div>

        {/* ADD STUDENT MODAL */}
        {showAddForm && (
          <div
            onClick={closeAddForm}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 10000,
              padding: "16px",
            }}
          >
            <div
              onClick={(event) => event.stopPropagation()}
              style={{
                width: "480px",
                maxWidth: "100%",
                maxHeight: "90vh",
                overflowY: "auto",
                background: "#ffffff",
                borderRadius: "12px",
                padding: "24px",
                boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "20px",
                }}
              >
                <div>
                  <h2 style={{ margin: 0 }}>Add Student</h2>
                  <p style={{ color: "#6b7280", marginBottom: 0 }}>
                    Enter the student's details below.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeAddForm}
                  disabled={saving}
                  aria-label="Close form"
                  style={{
                    border: "none",
                    background: "transparent",
                    cursor: "pointer",
                  }}
                >
                  <X size={22} />
                </button>
              </div>

              {formError && (
                <div
                  role="alert"
                  style={{
                    marginBottom: "16px",
                    padding: "11px",
                    borderRadius: "7px",
                    background: "#fef2f2",
                    color: "#b91c1c",
                    border: "1px solid #fecaca",
                  }}
                >
                  {formError}
                </div>
              )}

              {courses.length === 0 ? (
                <p>
                  No active courses are assigned to your teacher account.
                  Please contact the administrator.
                </p>
              ) : (
                <form onSubmit={handleAddStudent}>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "15px",
                    }}
                  >
                    <label>
                      <span
                        style={{
                          display: "block",
                          marginBottom: "6px",
                          fontWeight: 600,
                        }}
                      >
                        Student Name *
                      </span>
                      <input
                        style={inputStyle}
                        type="text"
                        required
                        maxLength={100}
                        placeholder="Enter full name"
                        value={form.name}
                        onChange={(event) =>
                          setForm((previous) => ({
                            ...previous,
                            name: event.target.value,
                          }))
                        }
                      />
                    </label>

                    <label>
                      <span
                        style={{
                          display: "block",
                          marginBottom: "6px",
                          fontWeight: 600,
                        }}
                      >
                        Student ID *
                      </span>
                      <input
                        style={inputStyle}
                        type="text"
                        required
                        maxLength={50}
                        placeholder="e.g. STU007"
                        value={form.studentId}
                        onChange={(event) =>
                          setForm((previous) => ({
                            ...previous,
                            studentId: event.target.value,
                          }))
                        }
                      />
                    </label>

                    <label>
                      <span
                        style={{
                          display: "block",
                          marginBottom: "6px",
                          fontWeight: 600,
                        }}
                      >
                        Email (optional)
                      </span>
                      <input
                        style={inputStyle}
                        type="email"
                        maxLength={254}
                        placeholder="student@example.com"
                        value={form.email}
                        onChange={(event) =>
                          setForm((previous) => ({
                            ...previous,
                            email: event.target.value,
                          }))
                        }
                      />
                    </label>

                    <label>
                      <span
                        style={{
                          display: "block",
                          marginBottom: "6px",
                          fontWeight: 600,
                        }}
                      >
                        Assigned Course *
                      </span>
                      <select
                        style={inputStyle}
                        required
                        value={form.courseIndex}
                        onChange={(event) =>
                          setForm((previous) => ({
                            ...previous,
                            courseIndex: event.target.value,
                          }))
                        }
                      >
                        <option value="">Select your course</option>
                        {courses.map((course, index) => (
                          <option key={`${course.name}-${index}`} value={index}>
                            {course.name} — {course.department},{" "}
                            {getSemesterLabel(course.semester)}
                          </option>
                        ))}
                      </select>
                    </label>

                    {form.courseIndex !== "" &&
                      courses[Number(form.courseIndex)] && (
                        <div
                          style={{
                            padding: "12px",
                            borderRadius: "7px",
                            background: "#fff7ed",
                            color: "#7c4a18",
                            fontSize: "14px",
                          }}
                        >
                          <strong>Department:</strong>{" "}
                          {courses[Number(form.courseIndex)].department}
                          <br />
                          <strong>Semester:</strong>{" "}
                          {getSemesterLabel(
                            courses[Number(form.courseIndex)].semester
                          )}
                          <br />
                          <span>
                            These values are determined by your selected
                            assigned course.
                          </span>
                        </div>
                      )}

                    <div
                      style={{
                        display: "flex",
                        justifyContent: "flex-end",
                        gap: "10px",
                        marginTop: "8px",
                      }}
                    >
                      <button
                        type="button"
                        onClick={closeAddForm}
                        disabled={saving}
                        style={{
                          padding: "10px 14px",
                          border: "1px solid #d1d5db",
                          borderRadius: "7px",
                          background: "#ffffff",
                          cursor: saving ? "not-allowed" : "pointer",
                        }}
                      >
                        Cancel
                      </button>

                      <button
                        type="submit"
                        disabled={saving}
                        style={{
                          ...buttonStyle,
                          opacity: saving ? 0.7 : 1,
                          cursor: saving ? "not-allowed" : "pointer",
                        }}
                      >
                        {saving ? "Saving..." : "Save Student"}
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {/* EDIT STUDENT MODAL */}
        {editingStudent && (
          <div
            onClick={closeEditStudent}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.55)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 10000,
              padding: "16px",
            }}
          >
            <div
              onClick={(event) => event.stopPropagation()}
              style={{
                width: "440px",
                maxWidth: "100%",
                maxHeight: "90vh",
                overflowY: "auto",
                background: "white",
                borderRadius: "12px",
                padding: "24px",
                boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "20px",
                }}
              >
                <div>
                  <h2 style={{ margin: 0 }}>Edit Student</h2>
                  <p style={{ color: "#6b7280", marginBottom: 0 }}>
                    Update the student's name or email address.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeEditStudent}
                  disabled={editSaving}
                  aria-label="Close edit form"
                  style={{
                    border: "none",
                    background: "transparent",
                    cursor: editSaving ? "not-allowed" : "pointer",
                  }}
                >
                  <X size={22} />
                </button>
              </div>

              {editError && (
                <div
                  role="alert"
                  style={{
                    marginBottom: "16px",
                    padding: "11px",
                    borderRadius: "7px",
                    background: "#fef2f2",
                    color: "#b91c1c",
                    border: "1px solid #fecaca",
                  }}
                >
                  {editError}
                </div>
              )}

              <form onSubmit={handleEditStudent}>
                <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                  <label>
                    <span style={{ display: "block", marginBottom: "6px", fontWeight: 600 }}>
                      Student ID
                    </span>
                    <input
                      style={inputStyle}
                      type="text"
                      value={editingStudent.id}
                      disabled
                    />
                  </label>

                  <label>
                    <span style={{ display: "block", marginBottom: "6px", fontWeight: 600 }}>
                      Student Name *
                    </span>
                    <input
                      style={inputStyle}
                      type="text"
                      required
                      maxLength={100}
                      value={editForm.name}
                      onChange={(event) =>
                        setEditForm((previous) => ({
                          ...previous,
                          name: event.target.value,
                        }))
                      }
                    />
                  </label>

                  <label>
                    <span style={{ display: "block", marginBottom: "6px", fontWeight: 600 }}>
                      Email (optional)
                    </span>
                    <input
                      style={inputStyle}
                      type="email"
                      maxLength={254}
                      value={editForm.email}
                      onChange={(event) =>
                        setEditForm((previous) => ({
                          ...previous,
                          email: event.target.value,
                        }))
                      }
                    />
                  </label>

                  <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "8px" }}>
                    <button
                      type="button"
                      onClick={closeEditStudent}
                      disabled={editSaving}
                      style={{
                        padding: "10px 14px",
                        border: "1px solid #d1d5db",
                        borderRadius: "7px",
                        background: "#ffffff",
                        cursor: editSaving ? "not-allowed" : "pointer",
                      }}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={editSaving}
                      style={{
                        ...buttonStyle,
                        opacity: editSaving ? 0.7 : 1,
                        cursor: editSaving ? "not-allowed" : "pointer",
                      }}
                    >
                      {editSaving ? "Updating..." : "Save Changes"}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* VIEW STUDENT MODAL */}
        {viewStudent && (
          <div
            onClick={() => setViewStudent(null)}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.55)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 9999,
              padding: "16px",
            }}
          >
            <div
              onClick={(event) => event.stopPropagation()}
              style={{
                width: "440px",
                maxWidth: "100%",
                maxHeight: "90vh",
                overflowY: "auto",
                background: "white",
                borderRadius: "14px",
                padding: "25px",
                boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <h2 style={{ margin: 0 }}>Student Details</h2>

                <button
                  type="button"
                  onClick={() => setViewStudent(null)}
                  style={{
                    border: "none",
                    background: "transparent",
                    fontSize: "28px",
                    cursor: "pointer",
                  }}
                >
                  ×
                </button>
              </div>

              <div
                style={{
                  width: "70px",
                  height: "70px",
                  borderRadius: "50%",
                  background: "#e8eefc",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "28px",
                  fontWeight: "bold",
                  margin: "20px auto 15px",
                }}
              >
                {viewStudent.name.charAt(0).toUpperCase()}
              </div>

              <h3 style={{ textAlign: "center", marginBottom: "5px" }}>
                {viewStudent.name}
              </h3>

              <p
                style={{
                  textAlign: "center",
                  color: "#666",
                  marginTop: 0,
                }}
              >
                {viewStudent.email}
              </p>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                  marginTop: "20px",
                }}
              >
                <div>
                  <strong>Student ID:</strong> {viewStudent.id}
                </div>
                <div>
                  <strong>Department:</strong> {viewStudent.department}
                </div>
                <div>
                  <strong>Semester:</strong> {viewStudent.semester}
                </div>
                <div>
                  <strong>Course:</strong> {viewStudent.course}
                </div>
                <div>
                  <strong>Attendance:</strong>{" "}
                  {viewStudent.attendance === null
                    ? "Not available"
                    : `${viewStudent.attendance}%`}
                </div>
                {/* <div>
                  <strong>Marks:</strong>{" "}
                  {viewStudent.marks === null
                    ? "Not available"
                    : `${viewStudent.marks}/100`}
                </div> */}
                <div>
                  <strong>Status:</strong> {viewStudent.status}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setViewStudent(null)}
                style={{
                  width: "100%",
                  marginTop: "25px",
                  padding: "10px",
                  border: "none",
                  borderRadius: "7px",
                  background: "#111827",
                  color: "white",
                  cursor: "pointer",
                }}
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}

export default TeacherStudents;
