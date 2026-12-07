
import { useEffect, useMemo, useState } from "react";
import Layout from "../../components/Layout";
import PerformanceDetails from "../../components/PerformanceDetails";
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2
} from "lucide-react";

const API_URL = `${import.meta.env.VITE_API_URL}`;

function getToken() {
  return sessionStorage.getItem("token");
}

function getHeaders() {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${getToken()}`
  };
}

function getArray(data, key) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.[key])) return data[key];
  return [];
}

function normalizeSemester(value) {
  if (value === undefined || value === null) return "";

  const semester = String(value).trim().toLowerCase();
  const match = semester.match(/\d+/);

  if (!match) return semester;

  const number = Number(match[0]);
  const suffix =
    number === 1 ? "st" :
    number === 2 ? "nd" :
    number === 3 ? "rd" : "th";

  return `${number}${suffix}`;
}

function normalizeDepartment(value) {
  const department = String(value || "").trim().toLowerCase();

  const aliases = {
    cse: "computer science",
    "computer science": "computer science",
    it: "information technology",
    "information technology": "information technology",
    ece: "electronics and communication",
    "electronics and communication": "electronics and communication"
  };

  return aliases[department] || department;
}

function TeacherPerformance() {
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("All");

  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [records, setRecords] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [viewRecord, setViewRecord] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const emptyRecord = {
    studentId: "",
    studentName: "",
    course: "",
    marks: "",
    totalMarks: "100"
  };

  const [newRecord, setNewRecord] = useState(emptyRecord);

  const getPercentage = (marks, totalMarks) => {
    if (!Number(totalMarks)) return 0;
    return Math.round((Number(marks) / Number(totalMarks)) * 100);
  };

  const getGrade = (percentage) => {
    if (percentage >= 90) return "A+";
    if (percentage >= 80) return "A";
    if (percentage >= 70) return "B";
    if (percentage >= 60) return "C";
    if (percentage >= 50) return "D";
    return "F";
  };

  async function request(url, options = {}) {
    const response = await fetch(`${API_URL}${url}`, {
      ...options,
      headers: {
        ...getHeaders(),
        ...options.headers
      }
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || "Something went wrong.");
    }

    return data;
  }

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [courseData, studentData, performanceData] =
        await Promise.all([
          request("/courses"),
          request("/students"),
          request("/performance")
        ]);

      const activeCourses = getArray(courseData, "courses").filter(
        (item) => item.status !== "Inactive"
      );

      const allStudents = getArray(studentData, "students").filter(
        (item) => item.status !== "Inactive"
      );

      const allRecords = getArray(
        performanceData,
        "records"
      ).map((record) => ({
        ...record,
        id: record.performanceId,
        studentId: record.studentId || "",
        studentName: record.studentName || "",
        course: record.course || "",
        marks: Number(record.marks),
        totalMarks: Number(record.totalMarks)
      }));

      setCourses(activeCourses);
      setStudents(allStudents);

      const assignedCourseNames = new Set(
        activeCourses.map((item) => item.name)
      );

      // Only show records for this teacher's available courses.
      setRecords(
        allRecords.filter((record) =>
          assignedCourseNames.has(record.course)
        )
      );

      if (activeCourses.length > 0) {
        setNewRecord((previous) => ({
          ...previous,
          course:
            previous.course &&
            activeCourses.some((item) => item.name === previous.course)
              ? previous.course
              : activeCourses[0].name
        }));
      }
    } catch (err) {
      setError(err.message || "Unable to load performance data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const selectedCourse = courses.find(
    (item) => item.name === newRecord.course
  );

  const studentsForSelectedCourse = useMemo(() => {
    if (!selectedCourse) return [];

    return students.filter((student) => {
      const sameDepartment =
        normalizeDepartment(student.department) ===
        normalizeDepartment(selectedCourse.department);

      const sameSemester =
        normalizeSemester(student.semester) ===
        normalizeSemester(selectedCourse.semester);

      return sameDepartment && sameSemester;
    });
  }, [students, selectedCourse]);

  const studentOptions = useMemo(() => {
    const options = [...studentsForSelectedCourse];

    // Keep the current student available when editing an older record.
    if (
      editingRecord &&
      newRecord.studentId &&
      !options.some(
        (student) => student.studentId === newRecord.studentId
      )
    ) {
      options.push({
        studentId: newRecord.studentId,
        name: newRecord.studentName
      });
    }

    return options;
  }, [
    studentsForSelectedCourse,
    editingRecord,
    newRecord.studentId,
    newRecord.studentName
  ]);

  const filteredRecords = records.filter((record) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      record.studentName.toLowerCase().includes(searchText) ||
      record.studentId.toLowerCase().includes(searchText);

    const matchesCourse =
      courseFilter === "All" || record.course === courseFilter;

    return matchesSearch && matchesCourse;
  });

  function openAddForm() {
    setEditingRecord(null);
    setError("");

    setNewRecord({
      ...emptyRecord,
      course: courses[0]?.name || ""
    });

    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingRecord(null);
    setNewRecord({
      ...emptyRecord,
      course: courses[0]?.name || ""
    });
  }

  function handleCourseChange(courseName) {
    setNewRecord((previous) => ({
      ...previous,
      course: courseName,
      studentId: "",
      studentName: ""
    }));
  }

  function handleStudentChange(studentId) {
    const student = studentOptions.find(
      (item) => item.studentId === studentId
    );

    setNewRecord((previous) => ({
      ...previous,
      studentId: student?.studentId || "",
      studentName: student?.name || student?.studentName || ""
    }));
  }

  async function handleAddRecord() {
    if (
      !newRecord.studentId ||
      !newRecord.studentName ||
      !newRecord.course ||
      newRecord.marks === "" ||
      newRecord.totalMarks === ""
    ) {
      setError("Please fill all required fields.");
      return;
    }

    const marks = Number(newRecord.marks);
    const totalMarks = Number(newRecord.totalMarks);

    if (
      !Number.isFinite(marks) ||
      !Number.isFinite(totalMarks) ||
      totalMarks <= 0 ||
      marks < 0 ||
      marks > totalMarks
    ) {
      setError("Marks must be between 0 and total marks.");
      return;
    }

    const course = courses.find(
      (item) => item.name === newRecord.course
    );

    if (!course) {
      setError("Please select a valid course.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      await request("/performance", {
        method: "POST",
        body: JSON.stringify({
          studentId: newRecord.studentId,
          studentName: newRecord.studentName,
          course: newRecord.course,
          semester: course.semester,
          marks,
          totalMarks
        })
      });

      closeForm();
      await loadData();
    } catch (err) {
      setError(err.message || "Failed to add marks.");
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(record) {
    setEditingRecord(record);
    setError("");

    setNewRecord({
      studentId: record.studentId,
      studentName: record.studentName,
      course: record.course,
      marks: String(record.marks),
      totalMarks: String(record.totalMarks)
    });

    setShowForm(true);
  }

  async function handleUpdateRecord() {
    if (
      !editingRecord?._id ||
      !newRecord.studentId ||
      !newRecord.studentName ||
      !newRecord.course ||
      newRecord.marks === "" ||
      newRecord.totalMarks === ""
    ) {
      setError("Please fill all required fields.");
      return;
    }

    const marks = Number(newRecord.marks);
    const totalMarks = Number(newRecord.totalMarks);

    if (
      !Number.isFinite(marks) ||
      !Number.isFinite(totalMarks) ||
      totalMarks <= 0 ||
      marks < 0 ||
      marks > totalMarks
    ) {
      setError("Marks must be between 0 and total marks.");
      return;
    }

    const course = courses.find(
      (item) => item.name === newRecord.course
    );

    if (!course) {
      setError("Please select a valid course.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      await request(`/performance/${editingRecord._id}`, {
        method: "PUT",
        body: JSON.stringify({
          studentId: newRecord.studentId,
          studentName: newRecord.studentName,
          course: newRecord.course,
          semester: course.semester,
          marks,
          totalMarks
        })
      });

      closeForm();
      await loadData();
    } catch (err) {
      setError(err.message || "Failed to update marks.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(record) {
    if (!record._id) {
      setError("This record has no database ID. Refresh and try again.");
      return;
    }

    if (!window.confirm(`Delete marks for ${record.studentName}?`)) {
      return;
    }

    setError("");

    try {
      await request(`/performance/${record._id}`, {
        method: "DELETE"
      });

      setRecords((previous) =>
        previous.filter((item) => item._id !== record._id)
      );

      if (viewRecord?._id === record._id) {
        setViewRecord(null);
      }
    } catch (err) {
      setError(err.message || "Failed to delete marks.");
    }
  }

  return (
    <Layout role="teacher">
      <div className="students-page">
        <div className="page-header">
          <div>
            <h1>Performance</h1>
            <p>Manage marks and academic performance of your students.</p>
          </div>

          <button
            className="add-btn"
            onClick={openAddForm}
            disabled={courses.length === 0}
          >
            <Plus size={18} />
            Add Marks
          </button>
        </div>

        {error && (
          <div className="error-message" role="alert">
            {error}
            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Dismiss error"
            >
              ×
            </button>
          </div>
        )}

        {showForm && (
          <div className="add-student-form">
            <h2>
              {editingRecord ? "Edit Performance" : "Add Performance"}
            </h2>

            <label>Course</label>
            <select
              value={newRecord.course}
              onChange={(e) => handleCourseChange(e.target.value)}
              disabled={saving}
            >
              {courses.map((item) => (
                <option key={item._id || item.courseId} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>

            <label>Student</label>
            <select
              value={newRecord.studentId}
              onChange={(e) => handleStudentChange(e.target.value)}
              disabled={saving || studentOptions.length === 0}
            >
              <option value="">Select student</option>
              {studentOptions.map((student) => (
                <option
                  key={student.studentId}
                  value={student.studentId}
                >
                  {student.name || student.studentName} ({student.studentId})
                </option>
              ))}
            </select>

            {studentOptions.length === 0 && (
              <p>No students match this course's department and semester.</p>
            )}

            <label>Marks Obtained</label>
            <input
              type="number"
              placeholder="Marks Obtained"
              min="0"
              max={newRecord.totalMarks || undefined}
              value={newRecord.marks}
              onChange={(e) =>
                setNewRecord({
                  ...newRecord,
                  marks: e.target.value
                })
              }
              disabled={saving}
            />

            <label>Total Marks</label>
            <input
              type="number"
              placeholder="Total Marks"
              min="1"
              value={newRecord.totalMarks}
              onChange={(e) =>
                setNewRecord({
                  ...newRecord,
                  totalMarks: e.target.value
                })
              }
              disabled={saving}
            />

            <div className="form-buttons">
              <button onClick={closeForm} disabled={saving}>
                Cancel
              </button>

              <button
                className="add-btn"
                onClick={
                  editingRecord ? handleUpdateRecord : handleAddRecord
                }
                disabled={saving || studentOptions.length === 0}
              >
                {saving
                  ? "Saving..."
                  : editingRecord
                    ? "Save Changes"
                    : "Add Marks"}
              </button>
            </div>
          </div>
        )}

        {viewRecord && (
          <PerformanceDetails
            record={viewRecord}
            onClose={() => setViewRecord(null)}
            getPercentage={getPercentage}
            getGrade={getGrade}
          />
        )}

        <div className="filters">
          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search student or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
          >
            <option value="All">All Courses</option>
            {courses.map((item) => (
              <option key={item._id || item.courseId} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Course</th>
                <th>Marks</th>
                <th>Percentage</th>
                <th>Grade</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {!loading &&
                filteredRecords.map((record) => {
                  const percentage = getPercentage(
                    record.marks,
                    record.totalMarks
                  );

                  const grade = getGrade(percentage);

                  return (
                    <tr key={record._id || record.performanceId}>
                      <td>
                        <strong>{record.studentName}</strong>
                        <br />
                        <span>{record.studentId}</span>
                      </td>

                      <td>{record.course}</td>
                      <td>
                        {record.marks} / {record.totalMarks}
                      </td>
                      <td>{percentage}%</td>

                      <td>
                        <span
                          className={
                            percentage >= 50
                              ? "status active-status"
                              : "status inactive-status"
                          }
                        >
                          {grade}
                        </span>
                      </td>

                      <td>
                        <div className="action-buttons">
                          <button
                            title="View"
                            onClick={() => setViewRecord(record)}
                          >
                            <Eye size={16} />
                          </button>

                          <button
                            title="Edit"
                            onClick={() => handleEdit(record)}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            title="Delete"
                            onClick={() => handleDelete(record)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>

          {loading && (
            <div className="no-results">Loading performance records...</div>
          )}

          {!loading && filteredRecords.length === 0 && (
            <div className="no-results">
              No performance records found.
            </div>
          )}
        </div>

        <div className="table-footer">
          <span>
            Showing {filteredRecords.length} of {records.length} records
          </span>
        </div>
      </div>
    </Layout>
  );
}

export default TeacherPerformance;
