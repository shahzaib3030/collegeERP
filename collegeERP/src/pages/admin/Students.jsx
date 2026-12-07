
import { useState, useEffect, useCallback } from "react";
import Layout from "../../components/Layout";
import { Search, Plus, Eye, Pencil, Trash2 } from "lucide-react";

const API_URL = `${import.meta.env.VITE_API_URL}/students`;

const emptyStudent = {
  id: "",
  name: "",
  email: "",
  department: "Computer Science",
  semester: "1st",
  status: "Active",
};

const getHeaders = (json = false) => ({
  ...(json ? { "Content-Type": "application/json" } : {}),
  Authorization: `Bearer ${sessionStorage.getItem("token")}`,
});

const formatSemester = (value) => {
  if (typeof value === "string" && /^(1st|2nd|3rd|\d+th)$/.test(value)) {
    return value;
  }

  const number = Number(value);
  if (!number) return "1st";
  if (number === 1) return "1st";
  if (number === 2) return "2nd";
  if (number === 3) return "3rd";
  return `${number}th`;
};

const toApiStudent = (student) => ({
  studentId: student.id.trim(),
  name: student.name.trim(),
  email: student.email.trim(),
  department: student.department,
  semester: Number.parseInt(student.semester, 10),
  status: student.status,
});

const fromApiStudent = (student) => {
  let department = student.department || "";

  if (department === "CSE") department = "Computer Science";
  if (department === "IT") department = "Information Technology";

  return {
    id: String(student.studentId ?? student.id ?? student._id ?? ""),
    name: student.name ?? "",
    email: student.email ?? "",
    department,
    semester: formatSemester(student.semester),
    status: student.status || "Active",
    mongoId: student._id,
  };
};

function Students() {
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All");
  const [semester, setSemester] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [viewStudent, setViewStudent] = useState(null);
  const [newStudent, setNewStudent] = useState({ ...emptyStudent });
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [createdCredentials, setCreatedCredentials] = useState(null);
  const [credentialsCopied, setCredentialsCopied] = useState(false);

  // LOAD STUDENTS
  const loadStudents = useCallback(async () => {
    try {
      setLoading(true);
      setApiError("");

      const response = await fetch(API_URL, {
        headers: getHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not load students.");
      }

      const studentList = Array.isArray(data)
        ? data
        : Array.isArray(data.students)
          ? data.students
          : [];

      setStudents(studentList.map(fromApiStudent));
    } catch (error) {
      console.error("Error loading students:", error);
      setApiError(error.message || "Could not connect to the backend.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  // COPY NEW STUDENT LOGIN CREDENTIALS
  const handleCopyCredentials = async () => {
    if (!createdCredentials) return;

    const credentialsText =
      `CollegeERP Student Login\n` +
      `Email: ${createdCredentials.email}\n` +
      `Temporary Password: ${createdCredentials.temporaryPassword}`;

    try {
      await navigator.clipboard.writeText(credentialsText);
      setCredentialsCopied(true);
    } catch (error) {
      console.error("Could not copy student credentials:", error);
      alert("Could not copy credentials. Please copy them manually.");
    }
  };

  // RESET AND CLOSE FORM
  const closeForm = () => {
    setShowForm(false);
    setEditingStudent(null);
    setNewStudent({ ...emptyStudent });
  };

  // OPEN ADD FORM
  const openAddForm = () => {
    setEditingStudent(null);
    setNewStudent({ ...emptyStudent });
    setShowForm(true);
  };

 
  // ADD STUDENT
  const handleAddStudent = async () => {
    const studentId = newStudent.id.trim();
    const studentName = newStudent.name.trim();
    const studentEmail = newStudent.email.trim();

    if (!studentId || !studentName || !studentEmail) {
      alert("Please fill all required fields");
      return;
    }

    // Check if the Student ID already exists
    const duplicateStudent = students.some(
      (student) =>
        student.id.trim().toLowerCase() === studentId.toLowerCase()
    );

    if (duplicateStudent) {
      alert(
        `Student ID "${studentId}" already exists. Please use a different ID.`
      );
      return;
    }

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: getHeaders(true),
        body: JSON.stringify({
          ...toApiStudent(newStudent),
          studentId,
          name: studentName,
          email: studentEmail,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        const errorMessage = result.error || result.message || "";

        if (
          response.status === 400 &&
          /duplicate key|E11000|studentId/i.test(errorMessage)
        ) {
          throw new Error(
            `Student ID "${studentId}" already exists. Please use a different ID.`
          );
        }

        throw new Error(result.message || "Failed to add student.");
      }

      const credentials = result.credentials;

      await loadStudents();
      closeForm();

      if (credentials?.temporaryPassword) {
        setCreatedCredentials(credentials);
        setCredentialsCopied(false);
      } else {
        alert("Student added successfully!");
      }
    } catch (error) {
      console.error("Error adding student:", error);
      alert(error.message || "Could not add student.");
    }
  };

  // DELETE STUDENT
  const handleDelete = async (student) => {
    if (!window.confirm(`Are you sure you want to delete ${student.id}?`)) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/${encodeURIComponent(student.id)}`,
        {
          method: "DELETE",
          headers: getHeaders(),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete student.");
      }

      setStudents((previous) =>
        previous.filter((item) => item.id !== student.id)
      );

      if (viewStudent?.id === student.id) {
        setViewStudent(null);
      }

      alert("Student deleted successfully!");
    } catch (error) {
      console.error("Error deleting student:", error);
      alert(error.message || "Could not delete student.");
    }
  };

  // OPEN EDIT FORM
  const handleEdit = (student) => {
    setEditingStudent(student);
    setNewStudent({
      id: student.id,
      name: student.name,
      email: student.email,
      department: student.department,
      semester: student.semester,
      status: student.status,
    });
    setShowForm(true);
  };

  // UPDATE STUDENT
  const handleUpdateStudent = async () => {
    if (
      !newStudent.id.trim() ||
      !newStudent.name.trim() ||
      !newStudent.email.trim()
    ) {
      alert("Please fill all required fields");
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/${encodeURIComponent(editingStudent.id)}`,
        {
          method: "PUT",
          headers: getHeaders(true),
          body: JSON.stringify(toApiStudent(newStudent)),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update student.");
      }

      await loadStudents();
      closeForm();
      alert("Student updated successfully!");
    } catch (error) {
      console.error("Error updating student:", error);
      alert(error.message || "Could not update student.");
    }
  };

  // SEARCH AND FILTER
  const filteredStudents = students.filter((student) => {
    const query = search.toLowerCase();

    return (
      (student.name.toLowerCase().includes(query) ||
        student.id.toLowerCase().includes(query)) &&
      (department === "All" || student.department === department) &&
      (semester === "All" || student.semester === semester)
    );
  });

  return (
    <Layout role="admin">
      <div className="students-page">
        {/* HEADER */}
        <div className="page-header">
          <div>
            <h1>Students</h1>
            <p>Manage and view all registered students.</p>
          </div>

          <button className="add-btn" onClick={openAddForm}>
            <Plus size={18} />
            Add Student
          </button>
        </div>

        {/* API ERROR */}
        {apiError && (
          <div className="no-results" role="alert">
            {apiError}
            <button onClick={loadStudents} style={{ marginLeft: "12px" }}>
              Retry
            </button>
          </div>
        )}

        {/* ADD / EDIT FORM */}
        {showForm && (
          <div className="add-student-form">
            <h2>{editingStudent ? "Edit Student" : "Add New Student"}</h2>

            <input
              type="text"
              placeholder="Student ID"
              value={newStudent.id}
              disabled={Boolean(editingStudent)}
              onChange={(e) =>
                setNewStudent({ ...newStudent, id: e.target.value })
              }
            />

            <input
              type="text"
              placeholder="Student Name"
              value={newStudent.name}
              onChange={(e) =>
                setNewStudent({ ...newStudent, name: e.target.value })
              }
            />

            <input
              type="email"
              placeholder="Email"
              value={newStudent.email}
              onChange={(e) =>
                setNewStudent({ ...newStudent, email: e.target.value })
              }
            />

            <select
              value={newStudent.department}
              onChange={(e) =>
                setNewStudent({ ...newStudent, department: e.target.value })
              }
            >
              <option>Computer Science</option>
              <option>Information Technology</option>
              <option>Mechanical</option>
              <option>Electronics</option>
            </select>

            <select
              value={newStudent.semester}
              onChange={(e) =>
                setNewStudent({ ...newStudent, semester: e.target.value })
              }
            >
              <option>1st</option>
              <option>3rd</option>
              <option>5th</option>
              <option>7th</option>
            </select>

            <select
              value={newStudent.status}
              onChange={(e) =>
                setNewStudent({ ...newStudent, status: e.target.value })
              }
            >
              <option>Active</option>
              <option>Inactive</option>
            </select>

            <div className="form-buttons">
              <button onClick={closeForm}>Cancel</button>
              <button
                className="add-btn"
                onClick={
                  editingStudent ? handleUpdateStudent : handleAddStudent
                }
              >
                {editingStudent ? "Save Changes" : "Add Student"}
              </button>
            </div>
          </div>
        )}

        {/* VIEW STUDENT POPUP */}
        {viewStudent && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0, 0, 0, 0.55)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 9999,
            }}
          >
            <div
              style={{
                width: "420px",
                maxWidth: "90%",
                background: "white",
                borderRadius: "12px",
                padding: "25px",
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
                <h2 style={{ margin: 0 }}>Student Details</h2>
                <button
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
                  margin: "0 auto 15px",
                }}
              >
                {viewStudent.name.charAt(0)}
              </div>

              <h3 style={{ textAlign: "center", marginBottom: "5px" }}>
                {viewStudent.name}
              </h3>

              <p style={{ textAlign: "center", marginTop: 0, color: "#666" }}>
                {viewStudent.email}
              </p>

              <div
                style={{
                  marginTop: "20px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
              >
                <div><strong>Student ID:</strong> {viewStudent.id}</div>
                <div><strong>Department:</strong> {viewStudent.department}</div>
                <div><strong>Semester:</strong> {viewStudent.semester}</div>
                <div><strong>Status:</strong> {viewStudent.status}</div>
              </div>

              <button
                onClick={() => setViewStudent(null)}
                style={{
                  width: "100%",
                  marginTop: "25px",
                  padding: "10px",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                  background: "#333",
                  color: "white",
                }}
              >
                Close
              </button>
            </div>
          </div>
        )}

        {/* NEW STUDENT LOGIN CREDENTIALS POPUP */}
        {createdCredentials && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0, 0, 0, 0.55)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 10000,
              padding: "16px",
            }}
          >
            <div
              style={{
                width: "420px",
                maxWidth: "100%",
                background: "white",
                borderRadius: "12px",
                padding: "25px",
                boxShadow: "0 10px 30px rgba(0, 0, 0, 0.25)",
              }}
            >
              <h2 style={{ marginTop: 0 }}>Student Account Created!</h2>
              <p>The student login account was created successfully.</p>

              <div style={{ marginBottom: "16px" }}>
                <strong>Email:</strong>
                <p style={{ margin: "6px 0 0", wordBreak: "break-word" }}>
                  {createdCredentials.email}
                </p>
              </div>

              <div style={{ marginBottom: "20px" }}>
                <strong>Temporary Password:</strong>
                <p
                  style={{
                    margin: "6px 0 0",
                    wordBreak: "break-word",
                    fontFamily: "monospace",
                  }}
                >
                  {createdCredentials.temporaryPassword}
                </p>
              </div>

              <p style={{ color: "#666", fontSize: "13px" }}>
                Copy these credentials and share them privately with the student.
              </p>

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "10px",
                  flexWrap: "wrap",
                }}
              >
                <button
                  type="button"
                  className="add-btn"
                  onClick={handleCopyCredentials}
                >
                  {credentialsCopied ? "Copied!" : "Copy Credentials"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCreatedCredentials(null);
                    setCredentialsCopied(false);
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* FILTERS */}
        <div className="filters">
          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search by name or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
          >
            <option>All</option>
            <option>Computer Science</option>
            <option>Information Technology</option>
            <option>Mechanical</option>
            <option>Electronics</option>
          </select>

          <select
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
          >
            <option>All</option>
            <option>1st</option>
            <option>3rd</option>
            <option>5th</option>
            <option>7th</option>
          </select>
        </div>

        {/* STUDENTS TABLE */}
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Student</th>
                <th>Department</th>
                <th>Semester</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {!loading &&
                filteredStudents.map((student) => (
                  <tr key={student.id}>
                    <td><strong>{student.id}</strong></td>
                    <td>
                      <div className="student-info">
                        <div className="student-avatar">
                          {student.name.charAt(0)}
                        </div>
                        <div>
                          <strong>{student.name}</strong>
                          <span>{student.email}</span>
                        </div>
                      </div>
                    </td>
                    <td>{student.department}</td>
                    <td>{student.semester}</td>
                    <td>
                      <span
                        className={
                          student.status === "Active"
                            ? "status active-status"
                            : "status inactive-status"
                        }
                      >
                        {student.status}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          title="View"
                          onClick={() => setViewStudent(student)}
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          title="Edit"
                          onClick={() => handleEdit(student)}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          title="Delete"
                          onClick={() => handleDelete(student)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>

          {loading && <div className="no-results">Loading students...</div>}

          {!loading && !apiError && filteredStudents.length === 0 && (
            <div className="no-results">No students found.</div>
          )}
        </div>

        {/* FOOTER */}
        <div className="table-footer">
          <span>
            Showing {filteredStudents.length} of {students.length} students
          </span>
        </div>
      </div>
    </Layout>
  );
}

export default Students;
