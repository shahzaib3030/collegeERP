import { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2
} from "lucide-react";

function Students() {

  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All");
  const [semester, setSemester] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [viewStudent, setViewStudent] = useState(null);

  const [newStudent, setNewStudent] = useState({
    id: "",
    name: "",
    email: "",
    department: "Computer Science",
    semester: "1st",
    status: "Active"
  },
);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");

  const API_URL = "http://localhost:5000/api/students";

  const formatSemester = (value) => {
    if (typeof value === "string" && value.endsWith("th") ||
        typeof value === "string" && (value.endsWith("st") || value.endsWith("nd") || value.endsWith("rd"))) {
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
    status: student.status
  });

  const fromApiStudent = (student) => {
    let displayDepartment = student.department || "";
    if (displayDepartment === "CSE") displayDepartment = "Computer Science";
    if (displayDepartment === "IT") displayDepartment = "Information Technology";

    return {
      id: student.studentId,
      name: student.name,
      email: student.email || "",
      department: displayDepartment,
      semester: formatSemester(student.semester),
      status: student.status || "Active",
      mongoId: student._id
    };
  };

  const loadStudents = async () => {
    try {
      setLoading(true);
      setApiError("");

      const response = await fetch(API_URL);
      if (!response.ok) {
        throw new Error("Could not load students from the backend.");
      }

      const data = await response.json();
      setStudents(data.map(fromApiStudent));
    } catch (error) {
      setApiError(error.message || "Could not connect to the backend.");
    } finally {
      setLoading(false);
    }
  };

useEffect(() => {
  loadStudents();
}, []);

  const filteredStudents = students.filter((student) => {

    const matchesSearch =
      student.name.toLowerCase().includes(search.toLowerCase()) ||
      student.id.toLowerCase().includes(search.toLowerCase());

    const matchesDepartment =
      department === "All" ||
      student.department === department;

    const matchesSemester =
      semester === "All" ||
      student.semester === semester;

    return (
      matchesSearch &&
      matchesDepartment &&
      matchesSemester
    );
  });


  // ADD STUDENT
  const handleAddStudent = async () => {
    if (!newStudent.id.trim() || !newStudent.name.trim() || !newStudent.email.trim()) {
      alert("Please fill all required fields");
      return;
    }

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(toApiStudent(newStudent))
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to add student.");
      }

      await loadStudents();
      setNewStudent({
        id: "",
        name: "",
        email: "",
        department: "Computer Science",
        semester: "1st",
        status: "Active"
      });
      setShowForm(false);
    } catch (error) {
      alert(error.message || "Could not connect to the backend.");
    }
  };

  // DELETE STUDENT
  const handleDelete = async (id) => {
    if (!window.confirm(`Are you sure you want to delete ${id}?`)) return;

    try {
      const response = await fetch(`${API_URL}/${encodeURIComponent(id)}`, {
        method: "DELETE"
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete student.");
      }

      await loadStudents();
    } catch (error) {
      alert(error.message || "Could not connect to the backend.");
    }
  };

  // EDIT STUDENT
  const handleEdit = (student) => {

    setEditingStudent(student);

    setNewStudent({
      id: student.id,
      name: student.name,
      email: student.email,
      department: student.department,
      semester: student.semester,
      status: student.status
    });

    setShowForm(true);
  };


  // UPDATE STUDENT
  const handleUpdateStudent = async () => {
    if (!newStudent.id.trim() || !newStudent.name.trim() || !newStudent.email.trim()) {
      alert("Please fill all required fields");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${encodeURIComponent(editingStudent.id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(toApiStudent(newStudent))
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update student.");
      }

      await loadStudents();
      setEditingStudent(null);
      setNewStudent({
        id: "",
        name: "",
        email: "",
        department: "Computer Science",
        semester: "1st",
        status: "Active"
      });
      setShowForm(false);
    } catch (error) {
      alert(error.message || "Could not connect to the backend.");
    }
  };

  // OPEN ADD FORM
  const openAddForm = () => {

    setEditingStudent(null);

    setNewStudent({
      id: "",
      name: "",
      email: "",
      department: "Computer Science",
      semester: "1st",
      status: "Active"
    });

    setShowForm(true);
  };


  // CLOSE FORM
  const closeForm = () => {

    setShowForm(false);
    setEditingStudent(null);

    setNewStudent({
      id: "",
      name: "",
      email: "",
      department: "Computer Science",
      semester: "1st",
      status: "Active"
    });
  };


  // VIEW STUDENT
  const handleView = (student) => {
    setViewStudent(student);
  };


  return (
    <Layout role="admin">

      <div className="students-page">

        {/* HEADER */}

        <div className="page-header">

          <div>
            <h1>Students</h1>
            <p>
              Manage and view all registered students.
            </p>
          </div>

          <button
            className="add-btn"
            onClick={openAddForm}
          >
            <Plus size={18} />
            Add Student
          </button>

        </div>


        {/* ADD / EDIT FORM */}

        {showForm && (

          <div className="add-student-form">

            <h2>
              {editingStudent
                ? "Edit Student"
                : "Add New Student"}
            </h2>

            <input
              type="text"
              placeholder="Student ID"
              value={newStudent.id}
              onChange={(e) =>
                setNewStudent({
                  ...newStudent,
                  id: e.target.value
                })
              }
            />

            <input
              type="text"
              placeholder="Student Name"
              value={newStudent.name}
              onChange={(e) =>
                setNewStudent({
                  ...newStudent,
                  name: e.target.value
                })
              }
            />

            <input
              type="email"
              placeholder="Email"
              value={newStudent.email}
              onChange={(e) =>
                setNewStudent({
                  ...newStudent,
                  email: e.target.value
                })
              }
            />

            <select
              value={newStudent.department}
              onChange={(e) =>
                setNewStudent({
                  ...newStudent,
                  department: e.target.value
                })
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
                setNewStudent({
                  ...newStudent,
                  semester: e.target.value
                })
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
                setNewStudent({
                  ...newStudent,
                  status: e.target.value
                })
              }
            >
              <option>Active</option>
              <option>Inactive</option>
            </select>

            <div className="form-buttons">

              <button onClick={closeForm}>
                Cancel
              </button>

              <button
                className="add-btn"
                onClick={
                  editingStudent
                    ? handleUpdateStudent
                    : handleAddStudent
                }
              >
                {editingStudent
                  ? "Save Changes"
                  : "Add Student"}
              </button>

            </div>

          </div>
        )}


        {/* VIEW STUDENT POPUP */}

        {viewStudent && (

          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: "rgba(0, 0, 0, 0.55)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 9999
            }}
          >

            <div
              style={{
                width: "420px",
                background: "white",
                borderRadius: "12px",
                padding: "25px",
                boxShadow: "0 10px 30px rgba(0,0,0,0.25)"
              }}
            >

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "20px"
                }}
              >

                <h2 style={{ margin: 0 }}>
                  Student Details
                </h2>

                <button
                  onClick={() => setViewStudent(null)}
                  style={{
                    border: "none",
                    background: "transparent",
                    fontSize: "28px",
                    cursor: "pointer"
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
                  margin: "0 auto 15px"
                }}
              >
                {viewStudent.name.charAt(0)}
              </div>


              <h3
                style={{
                  textAlign: "center",
                  marginBottom: "5px"
                }}
              >
                {viewStudent.name}
              </h3>

              <p
                style={{
                  textAlign: "center",
                  marginTop: 0,
                  color: "#666"
                }}
              >
                {viewStudent.email}
              </p>


              <div
                style={{
                  marginTop: "20px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px"
                }}
              >

                <div>
                  <strong>Student ID:</strong>{" "}
                  {viewStudent.id}
                </div>

                <div>
                  <strong>Department:</strong>{" "}
                  {viewStudent.department}
                </div>

                <div>
                  <strong>Semester:</strong>{" "}
                  {viewStudent.semester}
                </div>

                <div>
                  <strong>Status:</strong>{" "}
                  {viewStudent.status}
                </div>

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
                  color: "white"
                }}
              >
                Close
              </button>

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
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />

          </div>

          <select
            value={department}
            onChange={(e) =>
              setDepartment(e.target.value)
            }
          >
            <option>All</option>
            <option>Computer Science</option>
            <option>Information Technology</option>
            <option>Mechanical</option>
            <option>Electronics</option>
          </select>

          <select
            value={semester}
            onChange={(e) =>
              setSemester(e.target.value)
            }
          >
            <option>All</option>
            <option>1st</option>
            <option>3rd</option>
            <option>5th</option>
            <option>7th</option>
          </select>

        </div>


        {/* API STATUS */}
        {apiError && (
          <div className="no-results" role="alert">
            {apiError} Make sure the backend and MongoDB are running.
            <button onClick={loadStudents} style={{ marginLeft: "12px" }}>
              Retry
            </button>
          </div>
        )}

        {/* TABLE */}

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

              {!loading && filteredStudents.map((student) => (

                <tr key={student.id}>

                  <td>
                    <strong>
                      {student.id}
                    </strong>
                  </td>


                  <td>

                    <div className="student-info">

                      <div className="student-avatar">
                        {student.name.charAt(0)}
                      </div>

                      <div>

                        <strong>
                          {student.name}
                        </strong>

                        <span>
                          {student.email}
                        </span>

                      </div>

                    </div>

                  </td>


                  <td>
                    {student.department}
                  </td>


                  <td>
                    {student.semester}
                  </td>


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

                      {/* VIEW */}

                      <button
                        title="View"
                        onClick={() =>
                          handleView(student)
                        }
                      >
                        <Eye size={16} />
                      </button>


                      {/* EDIT */}

                      <button
                        title="Edit"
                        onClick={() =>
                          handleEdit(student)
                        }
                      >
                        <Pencil size={16} />
                      </button>


                      {/* DELETE */}

                      <button
                        title="Delete"
                        onClick={() =>
                          handleDelete(student.id)
                        }
                      >
                        <Trash2 size={16} />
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

          {!loading && !apiError && filteredStudents.length === 0 && (
            <div className="no-results">No students found.</div>
          )}

        </div>


        {/* FOOTER */}

        <div className="table-footer">

          <span>
            Showing {filteredStudents.length} of{" "}
            {students.length} students
          </span>

        </div>

      </div>

    </Layout>
  );
}

export default Students;