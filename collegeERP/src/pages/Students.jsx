import { useState } from "react";
import Layout from "../components/Layout";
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
  });

  const [students, setStudents] = useState([
    {
      id: "STU001",
      name: "Rahul Sharma",
      email: "rahul@gmail.com",
      department: "Computer Science",
      semester: "5th",
      status: "Active"
    },
    {
      id: "STU002",
      name: "Aman Kumar",
      email: "aman@gmail.com",
      department: "Information Technology",
      semester: "5th",
      status: "Active"
    },
    {
      id: "STU003",
      name: "Priya Singh",
      email: "priya@gmail.com",
      department: "Computer Science",
      semester: "3rd",
      status: "Active"
    },
    {
      id: "STU004",
      name: "Arjun Mehta",
      email: "arjun@gmail.com",
      department: "Mechanical",
      semester: "7th",
      status: "Inactive"
    },
    {
      id: "STU005",
      name: "Simran Kaur",
      email: "simran@gmail.com",
      department: "Electronics",
      semester: "5th",
      status: "Active"
    }
  ]);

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
  const handleAddStudent = () => {

    if (
      !newStudent.id ||
      !newStudent.name ||
      !newStudent.email
    ) {
      alert("Please fill all required fields");
      return;
    }

    setStudents([
      ...students,
      newStudent
    ]);

    setNewStudent({
      id: "",
      name: "",
      email: "",
      department: "Computer Science",
      semester: "1st",
      status: "Active"
    });

    setShowForm(false);
  };


  // DELETE STUDENT
  const handleDelete = (id) => {
    setStudents(
      students.filter((student) => student.id !== id)
    );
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
  const handleUpdateStudent = () => {

    if (
      !newStudent.id ||
      !newStudent.name ||
      !newStudent.email
    ) {
      alert("Please fill all required fields");
      return;
    }

    setStudents(
      students.map((student) =>
        student.id === editingStudent.id
          ? newStudent
          : student
      )
    );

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

              {filteredStudents.map((student) => (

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


          {filteredStudents.length === 0 && (

            <div className="no-results">
              No students found.
            </div>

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