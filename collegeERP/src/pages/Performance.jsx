import { useState } from "react";
import Layout from "../components/Layout";
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2
} from "lucide-react";

function Performance() {

  const [search, setSearch] = useState("");
  const [semester, setSemester] = useState("All");
  const [course, setCourse] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [editingPerformance, setEditingPerformance] = useState(null);
  const [viewPerformance, setViewPerformance] = useState(null);

  const [newPerformance, setNewPerformance] = useState({
    id: "",
    studentName: "",
    course: "Database Management System",
    semester: "5th",
    marks: "",
    totalMarks: 100
  });

  const [performances, setPerformances] = useState([
    {
      id: "PER001",
      studentId: "STU001",
      studentName: "Rahul Sharma",
      course: "Database Management System",
      semester: "5th",
      marks: 86,
      totalMarks: 100
    },
    {
      id: "PER002",
      studentId: "STU002",
      studentName: "Aman Kumar",
      course: "Database Management System",
      semester: "5th",
      marks: 74,
      totalMarks: 100
    },
    {
      id: "PER003",
      studentId: "STU003",
      studentName: "Priya Singh",
      course: "Data Structures",
      semester: "3rd",
      marks: 92,
      totalMarks: 100
    },
    {
      id: "PER004",
      studentId: "STU004",
      studentName: "Arjun Mehta",
      course: "Thermodynamics",
      semester: "7th",
      marks: 61,
      totalMarks: 100
    },
    {
      id: "PER005",
      studentId: "STU005",
      studentName: "Simran Kaur",
      course: "Digital Electronics",
      semester: "5th",
      marks: 80,
      totalMarks: 100
    }
  ]);

  const getPercentage = (marks, totalMarks) => {
    return Math.round((marks / totalMarks) * 100);
  };

  const getGrade = (percentage) => {
    if (percentage >= 90) return "A+";
    if (percentage >= 80) return "A";
    if (percentage >= 70) return "B";
    if (percentage >= 60) return "C";
    if (percentage >= 50) return "D";
    return "F";
  };

  const filteredPerformances = performances.filter((item) => {

    const matchesSearch =
      item.studentName
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      item.studentId
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesSemester =
      semester === "All" ||
      item.semester === semester;

    const matchesCourse =
      course === "All" ||
      item.course === course;

    return (
      matchesSearch &&
      matchesSemester &&
      matchesCourse
    );
  });

  const openAddForm = () => {

    setEditingPerformance(null);

    setNewPerformance({
      id: "",
      studentName: "",
      course: "Database Management System",
      semester: "5th",
      marks: "",
      totalMarks: 100
    });

    setShowForm(true);
  };

  const closeForm = () => {

    setShowForm(false);
    setEditingPerformance(null);

    setNewPerformance({
      id: "",
      studentName: "",
      course: "Database Management System",
      semester: "5th",
      marks: "",
      totalMarks: 100
    });
  };

  const handleAddPerformance = () => {

    if (
      !newPerformance.id ||
      !newPerformance.studentName ||
      newPerformance.marks === ""
    ) {
      alert("Please fill all required fields");
      return;
    }

    if (
      Number(newPerformance.marks) < 0 ||
      Number(newPerformance.marks) > Number(newPerformance.totalMarks)
    ) {
      alert("Marks must be between 0 and total marks");
      return;
    }

    setPerformances([
      ...performances,
      {
        ...newPerformance,
        marks: Number(newPerformance.marks),
        totalMarks: Number(newPerformance.totalMarks)
      }
    ]);

    closeForm();
  };

  const handleEdit = (item) => {

    setEditingPerformance(item);

    setNewPerformance({
      id: item.id,
      studentName: item.studentName,
      course: item.course,
      semester: item.semester,
      marks: item.marks,
      totalMarks: item.totalMarks
    });

    setShowForm(true);
  };

  const handleUpdatePerformance = () => {

    if (
      !newPerformance.id ||
      !newPerformance.studentName ||
      newPerformance.marks === ""
    ) {
      alert("Please fill all required fields");
      return;
    }

    if (
      Number(newPerformance.marks) < 0 ||
      Number(newPerformance.marks) > Number(newPerformance.totalMarks)
    ) {
      alert("Marks must be between 0 and total marks");
      return;
    }

    setPerformances(
      performances.map((item) =>
        item.id === editingPerformance.id
          ? {
              ...newPerformance,
              marks: Number(newPerformance.marks),
              totalMarks: Number(newPerformance.totalMarks)
            }
          : item
      )
    );

    closeForm();
  };

  const handleDelete = (id) => {

    setPerformances(
      performances.filter(
        (item) => item.id !== id
      )
    );
  };

  const handleView = (item) => {
    setViewPerformance(item);
  };

  return (
    <Layout role="admin">

      <div className="students-page">

        {/* HEADER */}

        <div className="page-header">

          <div>
            <h1>Performance</h1>

            <p>
              Manage student marks and academic performance.
            </p>
          </div>

          <button
            className="add-btn"
            onClick={openAddForm}
          >
            <Plus size={18} />
            Add Performance
          </button>

        </div>


        {/* ADD / EDIT FORM */}

        {showForm && (

          <div className="add-student-form">

            <h2>
              {editingPerformance
                ? "Edit Performance"
                : "Add Performance"}
            </h2>


            <input
              type="text"
              placeholder="Performance ID"
              value={newPerformance.id}
              onChange={(e) =>
                setNewPerformance({
                  ...newPerformance,
                  id: e.target.value
                })
              }
            />


            <input
              type="text"
              placeholder="Student Name"
              value={newPerformance.studentName}
              onChange={(e) =>
                setNewPerformance({
                  ...newPerformance,
                  studentName: e.target.value
                })
              }
            />


            <select
              value={newPerformance.course}
              onChange={(e) =>
                setNewPerformance({
                  ...newPerformance,
                  course: e.target.value
                })
              }
            >
              <option>Database Management System</option>
              <option>Data Structures</option>
              <option>Web Technologies</option>
              <option>Computer Networks</option>
              <option>Thermodynamics</option>
              <option>Digital Electronics</option>
            </select>


            <select
              value={newPerformance.semester}
              onChange={(e) =>
                setNewPerformance({
                  ...newPerformance,
                  semester: e.target.value
                })
              }
            >
              <option>1st</option>
              <option>3rd</option>
              <option>5th</option>
              <option>7th</option>
            </select>


            <input
              type="number"
              placeholder="Marks Obtained"
              min="0"
              value={newPerformance.marks}
              onChange={(e) =>
                setNewPerformance({
                  ...newPerformance,
                  marks: e.target.value
                })
              }
            />


            <input
              type="number"
              placeholder="Total Marks"
              min="1"
              value={newPerformance.totalMarks}
              onChange={(e) =>
                setNewPerformance({
                  ...newPerformance,
                  totalMarks: e.target.value
                })
              }
            />


            <div className="form-buttons">

              <button onClick={closeForm}>
                Cancel
              </button>

              <button
                className="add-btn"
                onClick={
                  editingPerformance
                    ? handleUpdatePerformance
                    : handleAddPerformance
                }
              >
                {editingPerformance
                  ? "Save Changes"
                  : "Add Performance"}
              </button>

            </div>

          </div>
        )}


        {/* VIEW POPUP */}

        {viewPerformance && (

          <div
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.55)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 9999
            }}
          >

            <div
              style={{
                width: "440px",
                background: "white",
                borderRadius: "14px",
                padding: "25px",
                boxShadow: "0 10px 30px rgba(0,0,0,0.25)"
              }}
            >

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center"
                }}
              >

                <h2>
                  Performance Details
                </h2>

                <button
                  onClick={() =>
                    setViewPerformance(null)
                  }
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


              <h3>
                {viewPerformance.studentName}
              </h3>

              <p>
                {viewPerformance.studentId}
              </p>


              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                  marginTop: "20px"
                }}
              >

                <div>
                  <strong>Course:</strong>{" "}
                  {viewPerformance.course}
                </div>

                <div>
                  <strong>Semester:</strong>{" "}
                  {viewPerformance.semester}
                </div>

                <div>
                  <strong>Marks:</strong>{" "}
                  {viewPerformance.marks} /{" "}
                  {viewPerformance.totalMarks}
                </div>

                <div>
                  <strong>Percentage:</strong>{" "}
                  {getPercentage(
                    viewPerformance.marks,
                    viewPerformance.totalMarks
                  )}%
                </div>

                <div>
                  <strong>Grade:</strong>{" "}
                  {getGrade(
                    getPercentage(
                      viewPerformance.marks,
                      viewPerformance.totalMarks
                    )
                  )}
                </div>

              </div>


              <button
                onClick={() =>
                  setViewPerformance(null)
                }
                style={{
                  width: "100%",
                  marginTop: "25px",
                  padding: "10px",
                  border: "none",
                  borderRadius: "7px",
                  background: "#111827",
                  color: "white",
                  cursor: "pointer"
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
              placeholder="Search student or ID..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />

          </div>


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


          <select
            value={course}
            onChange={(e) =>
              setCourse(e.target.value)
            }
          >
            <option>All</option>
            <option>Database Management System</option>
            <option>Data Structures</option>
            <option>Web Technologies</option>
            <option>Computer Networks</option>
            <option>Thermodynamics</option>
            <option>Digital Electronics</option>
          </select>

        </div>


        {/* TABLE */}

        <div className="table-container">

          <table>

            <thead>

              <tr>
                <th>Student</th>
                <th>Course</th>
                <th>Semester</th>
                <th>Marks</th>
                <th>Percentage</th>
                <th>Grade</th>
                <th>Actions</th>
              </tr>

            </thead>


            <tbody>

              {filteredPerformances.map((item) => {

                const percentage = getPercentage(
                  item.marks,
                  item.totalMarks
                );

                const grade = getGrade(percentage);

                return (
                  <tr key={item.id}>

                    <td>
                      <strong>
                        {item.studentName}
                      </strong>

                      <br />

                      <span>
                        {item.studentId}
                      </span>
                    </td>


                    <td>
                      {item.course}
                    </td>


                    <td>
                      {item.semester}
                    </td>


                    <td>
                      {item.marks} / {item.totalMarks}
                    </td>


                    <td>
                      {percentage}%
                    </td>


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
                          onClick={() =>
                            handleView(item)
                          }
                        >
                          <Eye size={16} />
                        </button>


                        <button
                          title="Edit"
                          onClick={() =>
                            handleEdit(item)
                          }
                        >
                          <Pencil size={16} />
                        </button>


                        <button
                          title="Delete"
                          onClick={() =>
                            handleDelete(item.id)
                          }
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


          {filteredPerformances.length === 0 && (

            <div className="no-results">
              No performance records found.
            </div>

          )}

        </div>


        {/* FOOTER */}

        <div className="table-footer">

          <span>
            Showing {filteredPerformances.length} of{" "}
            {performances.length} records
          </span>

        </div>

      </div>

    </Layout>
  );
}

export default Performance;