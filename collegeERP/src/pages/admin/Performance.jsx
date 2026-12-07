
import { useEffect, useState } from "react";
import Layout from "../../components/Layout";

const STUDENTS_API = `${import.meta.env.VITE_API_URL}/students`;
const PERFORMANCE_API = `${import.meta.env.VITE_API_URL}/performance`;

const getAuthHeaders = (json = false) => ({
  ...(json ? { "Content-Type": "application/json" } : {}),
  Authorization: `Bearer ${sessionStorage.getItem("token") || ""}`,
});

function Performance() {
  const [students, setStudents] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [activeStudent, setActiveStudent] = useState(null);
  const [editingRecord, setEditingRecord] = useState(null);

  const emptyForm = {
    course: "",
    semester: "",
    marks: "",
    totalMarks: "100",
  };

  const [form, setForm] = useState(emptyForm);

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [studentsResponse, performanceResponse] =
        await Promise.all([
          fetch(STUDENTS_API, {
            headers: getAuthHeaders(),
          }),
          fetch(PERFORMANCE_API, {
            headers: getAuthHeaders(),
          }),
        ]);

      if (!studentsResponse.ok) {
        const data = await studentsResponse.json().catch(() => ({}));
        throw new Error(
          data.message || data.error || `Students API failed (${studentsResponse.status})`
        );
      }

      if (!performanceResponse.ok) {
        const data = await performanceResponse.json().catch(() => ({}));
        throw new Error(
          data.message || data.error || `Performance API failed (${performanceResponse.status})`
        );
      }

      const studentsData = await studentsResponse.json();
      const performanceData = await performanceResponse.json();

      const studentList = Array.isArray(studentsData)
        ? studentsData
        : studentsData.students || [];

      const performanceList = Array.isArray(performanceData)
        ? performanceData
        : performanceData.performance || [];

      setStudents(
        studentList.map((student) => ({
          ...student,
          id: String(
            student.studentId ?? student.id ?? student._id ?? ""
          ),
          name: student.name ?? student.studentName ?? "",
          semester: String(student.semester ?? ""),
          department: student.department ?? "",
        }))
      );

      setRecords(performanceList);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function getStudentRecords(student) {
    return records.filter((record) => {
      if (
        record.studentId &&
        String(record.studentId) === student.id
      ) {
        return true;
      }

      return (
        !record.studentId &&
        record.studentName &&
        record.studentName.trim().toLowerCase() ===
          student.name.trim().toLowerCase()
      );
    });
  }

  function openAddForm(student) {
    setActiveStudent(student);
    setEditingRecord(null);
    setForm({
      ...emptyForm,
      semester: student.semester,
    });
    setShowForm(true);
  }

  function openEditForm(student, record) {
    setActiveStudent(student);
    setEditingRecord(record);

    setForm({
      course: record.course ?? "",
      semester: String(record.semester ?? student.semester),
      marks: String(record.marks ?? ""),
      totalMarks: String(record.totalMarks ?? "100"),
    });

    setShowForm(true);
  }

  async function handleSave(e) {
    e.preventDefault();

    if (!activeStudent) return;

    const marks = Number(form.marks);
    const totalMarks = Number(form.totalMarks);

    if (
      !form.course.trim() ||
      !form.semester.trim() ||
      form.marks === "" ||
      form.totalMarks === "" ||
      !Number.isFinite(marks) ||
      !Number.isFinite(totalMarks) ||
      marks < 0 ||
      totalMarks <= 0 ||
      marks > totalMarks
    ) {
      alert("Enter valid course, semester and marks.");
      return;
    }

    const payload = {
      studentId: activeStudent.id,
      studentName: activeStudent.name,
      course: form.course.trim(),
      semester: form.semester.trim(),
      marks,
      totalMarks,
    };

    try {
      const url = editingRecord
        ? `${PERFORMANCE_API}/${editingRecord._id}`
        : PERFORMANCE_API;

      const response = await fetch(url, {
        method: editingRecord ? "PUT" : "POST",
        headers: getAuthHeaders(true),
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(
          data.message || data.error || `Failed to save marks (${response.status}).`
        );
      }

      setShowForm(false);
      setActiveStudent(null);
      setEditingRecord(null);
      setForm(emptyForm);

      await loadData();
    } catch (err) {
      alert(err.message || "Could not save marks.");
    }
  }

  async function handleDelete(record) {
    if (!window.confirm("Delete this performance record?")) return;

    try {
      const response = await fetch(
        `${PERFORMANCE_API}/${record._id}`,
        {
          method: "DELETE",
          headers: getAuthHeaders(),
        }
      );

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(
          data.message || data.error || `Failed to delete record (${response.status}).`
        );
      }

      await loadData();
    } catch (err) {
      alert(err.message || "Could not delete record.");
    }
  }

  const pageStyle = {
    width: "100%",
    maxWidth: "100%",
    boxSizing: "border-box",
  };

  const tableWrapperStyle = {
    width: "100%",
    maxWidth: "100%",
    overflowX: "auto",
    marginTop: "20px",
    border: "1px solid #e5e7eb",
    borderRadius: "8px",
    background: "#ffffff",
  };

  const tableStyle = {
    width: "100%",
    minWidth: "900px",
    borderCollapse: "collapse",
    tableLayout: "auto",
    textAlign: "left",
  };

  const thStyle = {
    padding: "14px 16px",
    background: "#fff4e8",
    color: "#333333",
    borderBottom: "1px solid #e5e7eb",
    whiteSpace: "nowrap",
    fontSize: "14px",
    lineHeight: "1.5",
  };

  const tdStyle = {
    padding: "14px 16px",
    borderBottom: "1px solid #eeeeee",
    verticalAlign: "top",
    lineHeight: "1.6",
    fontSize: "14px",
  };

  const buttonStyle = {
    padding: "9px 13px",
    border: "1px solid #dddddd",
    borderRadius: "6px",
    background: "#ffffff",
    cursor: "pointer",
    whiteSpace: "nowrap",
    margin: "3px",
  };

  const inputStyle = {
    width: "100%",
    boxSizing: "border-box",
    padding: "10px 12px",
    border: "1px solid #d1d5db",
    borderRadius: "6px",
    fontSize: "14px",
  };

  return (
    <Layout role="admin">
      <div className="dashboard" style={pageStyle}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "16px",
            flexWrap: "wrap",
          }}
        >
          <div>
            <h1 style={{ marginBottom: "8px" }}>
              Student Performance
            </h1>

            <p style={{ marginTop: 0, color: "#666666" }}>
              All registered students and their academic marks.
            </p>
          </div>

        
<div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
  <button
    type="button"
    style={{
      ...buttonStyle,
      background: "#fff0df",
      borderColor: "#f3c89b",
    }}
    onClick={() => {
      window.location.href = "/admin/students";
    }}
  >
    + Add Student
  </button>

  <button
    type="button"
    style={buttonStyle}
    onClick={loadData}
  >
    Refresh Students
  </button>
</div>

        </div>

        {error && (
          <p role="alert" style={{ color: "#b91c1c" }}>
            {error}
          </p>
        )}

        {loading ? (
          <p>Loading students...</p>
        ) : students.length === 0 && !error ? (
          <p>
            No students found. Add students in Admin → Students.
          </p>
        ) : (
          !error && (
            <div style={tableWrapperStyle}>
              <table style={tableStyle}>
                <thead>
                  <tr>
                    <th style={thStyle}>Student ID</th>
                    <th style={thStyle}>Student Name</th>
                    <th style={thStyle}>Department</th>
                    <th style={thStyle}>Semester</th>
                    <th style={thStyle}>Performance Records</th>
                    <th style={thStyle}>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {students.map((student) => {
                    const studentRecords = getStudentRecords(student);

                    return (
                      <tr key={student.id}>
                        <td style={tdStyle}>
                          {student.id || "—"}
                        </td>

                        <td style={tdStyle}>
                          {student.name || "—"}
                        </td>

                        <td style={tdStyle}>
                          {student.department || "—"}
                        </td>

                        <td style={tdStyle}>
                          {student.semester || "—"}
                        </td>

                        <td style={{ ...tdStyle, minWidth: "240px" }}>
                          {studentRecords.length === 0 ? (
                            <span style={{ color: "#777777" }}>
                              No marks added
                            </span>
                          ) : (
                            studentRecords.map((record) => (
                              <div
                                key={record._id}
                                style={{
                                  paddingBottom: "12px",
                                  marginBottom: "12px",
                                  borderBottom: "1px solid #eeeeee",
                                }}
                              >
                                <strong>{record.course}</strong>

                                <div>
                                  Semester: {record.semester}
                                </div>

                                <div>
                                  Marks: {record.marks}/{record.totalMarks}
                                </div>

                                <button
                                  type="button"
                                  style={buttonStyle}
                                  onClick={() =>
                                    openEditForm(student, record)
                                  }
                                >
                                  Edit
                                </button>

                                <button
                                  type="button"
                                  style={buttonStyle}
                                  onClick={() => handleDelete(record)}
                                >
                                  Delete
                                </button>
                              </div>
                            ))
                          )}
                        </td>

                        <td style={tdStyle}>
                          <button
                            type="button"
                            style={{
                              ...buttonStyle,
                              background: "#fff0df",
                              borderColor: "#f3c89b",
                            }}
                            onClick={() => openAddForm(student)}
                          >
                            + Add Marks
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        )}

        {showForm && activeStudent && (
          <div
            style={{
              marginTop: "24px",
              padding: "24px",
              background: "#ffffff",
              border: "1px solid #e5e7eb",
              borderRadius: "10px",
              maxWidth: "560px",
              boxSizing: "border-box",
            }}
          >
            <h2>{editingRecord ? "Edit Marks" : "Add Marks"}</h2>

            <p style={{ color: "#555555" }}>
              Adding marks for{" "}
              <strong>{activeStudent.name}</strong> ({activeStudent.id})
            </p>

            <form onSubmit={handleSave}>
              <div style={{ marginBottom: "16px" }}>
                <label
                  htmlFor="course"
                  style={{ display: "block", marginBottom: "7px" }}
                >
                  Course
                </label>

                <input
                  id="course"
                  style={inputStyle}
                  type="text"
                  placeholder="Enter course name"
                  value={form.course}
                  onChange={(e) =>
                    setForm({ ...form, course: e.target.value })
                  }
                  required
                />
              </div>

              <div style={{ marginBottom: "16px" }}>
                <label
                  htmlFor="semester"
                  style={{ display: "block", marginBottom: "7px" }}
                >
                  Semester
                </label>

                <input
                  id="semester"
                  style={inputStyle}
                  type="text"
                  placeholder="e.g. 5th"
                  value={form.semester}
                  onChange={(e) =>
                    setForm({ ...form, semester: e.target.value })
                  }
                  required
                />
              </div>

              <div style={{ marginBottom: "16px" }}>
                <label
                  htmlFor="marks"
                  style={{ display: "block", marginBottom: "7px" }}
                >
                  Marks Obtained
                </label>

                <input
                  id="marks"
                  style={inputStyle}
                  type="number"
                  min="0"
                  value={form.marks}
                  onChange={(e) =>
                    setForm({ ...form, marks: e.target.value })
                  }
                  required
                />
              </div>

              <div style={{ marginBottom: "20px" }}>
                <label
                  htmlFor="totalMarks"
                  style={{ display: "block", marginBottom: "7px" }}
                >
                  Total Marks
                </label>

                <input
                  id="totalMarks"
                  style={inputStyle}
                  type="number"
                  min="1"
                  value={form.totalMarks}
                  onChange={(e) =>
                    setForm({ ...form, totalMarks: e.target.value })
                  }
                  required
                />
              </div>

              <button type="submit" style={buttonStyle}>
                {editingRecord ? "Update Marks" : "Save Marks"}
              </button>

              <button
                type="button"
                style={buttonStyle}
                onClick={() => {
                  setShowForm(false);
                  setActiveStudent(null);
                  setEditingRecord(null);
                }}
              >
                Cancel
              </button>
            </form>
          </div>
        )}
      </div>
    </Layout>
  );
}

export default Performance;
