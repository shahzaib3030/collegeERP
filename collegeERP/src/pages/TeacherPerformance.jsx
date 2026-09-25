import { useState } from "react";
import Layout from "../components/Layout";
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2
} from "lucide-react";

function TeacherPerformance() {

  const [search, setSearch] = useState("");
  const [course, setCourse] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [viewRecord, setViewRecord] = useState(null);

  const [newRecord, setNewRecord] = useState({
    id: "",
    studentId: "",
    studentName: "",
    course: "Database Management System",
    marks: "",
    totalMarks: 100
  });

  const [records, setRecords] = useState([
    {
      id: "TP001",
      studentId: "STU001",
      studentName: "Rahul Sharma",
      course: "Database Management System",
      marks: 86,
      totalMarks: 100
    },
    {
      id: "TP002",
      studentId: "STU002",
      studentName: "Aman Kumar",
      course: "Database Management System",
      marks: 74,
      totalMarks: 100
    },
    {
      id: "TP003",
      studentId: "STU003",
      studentName: "Priya Singh",
      course: "Database Management System",
      marks: 92,
      totalMarks: 100
    },
    {
      id: "TP004",
      studentId: "STU004",
      studentName: "Arjun Mehta",
      course: "Database Management System",
      marks: 61,
      totalMarks: 100
    },
    {
      id: "TP005",
      studentId: "STU005",
      studentName: "Simran Kaur",
      course: "Database Management System",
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

  const filteredRecords = records.filter((record) => {

    const matchesSearch =
      record.studentName
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      record.studentId
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesCourse =
      course === "All" ||
      record.course === course;

    return matchesSearch && matchesCourse;
  });

  const openAddForm = () => {
    setEditingRecord(null);

    setNewRecord({
      id: "",
      studentId: "",
      studentName: "",
      course: "Database Management System",
      marks: "",
      totalMarks: 100
    });

    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingRecord(null);

    setNewRecord({
      id: "",
      studentId: "",
      studentName: "",
      course: "Database Management System",
      marks: "",
      totalMarks: 100
    });
  };

  const handleAddRecord = () => {

    if (
      !newRecord.id ||
      !newRecord.studentId ||
      !newRecord.studentName ||
      newRecord.marks === ""
    ) {
      alert("Please fill all required fields");
      return;
    }

    if (
      Number(newRecord.marks) < 0 ||
      Number(newRecord.marks) > Number(newRecord.totalMarks)
    ) {
      alert("Marks must be between 0 and total marks");
      return;
    }

    setRecords([
      ...records,
      {
        ...newRecord,
        marks: Number(newRecord.marks),
        totalMarks: Number(newRecord.totalMarks)
      }
    ]);

    closeForm();
  };

  const handleEdit = (record) => {

    setEditingRecord(record);

    setNewRecord({
      id: record.id,
      studentId: record.studentId,
      studentName: record.studentName,
      course: record.course,
      marks: record.marks,
      totalMarks: record.totalMarks
    });

    setShowForm(true);
  };

  const handleUpdateRecord = () => {

    if (
      !newRecord.id ||
      !newRecord.studentId ||
      !newRecord.studentName ||
      newRecord.marks === ""
    ) {
      alert("Please fill all required fields");
      return;
    }

    if (
      Number(newRecord.marks) < 0 ||
      Number(newRecord.marks) > Number(newRecord.totalMarks)
    ) {
      alert("Marks must be between 0 and total marks");
      return;
    }

    setRecords(
      records.map((record) =>
        record.id === editingRecord.id
          ? {
              ...newRecord,
              marks: Number(newRecord.marks),
              totalMarks: Number(newRecord.totalMarks)
            }
          : record
      )
    );

    closeForm();
  };

  const handleDelete = (id) => {

    setRecords(
      records.filter((record) => record.id !== id)
    );
  };

  const handleView = (record) => {
    setViewRecord(record);
  };

  return (
    <Layout role="teacher">

      <div className="students-page">

        {/* HEADER */}

        <div className="page-header">

          <div>
            <h1>Performance</h1>

            <p>
              Manage marks and academic performance of your students.
            </p>
          </div>

          <button
            className="add-btn"
            onClick={openAddForm}
          >
            <Plus size={18} />
            Add Marks
          </button>

        </div>


        {/* ADD / EDIT FORM */}

        {showForm && (

          <div className="add-student-form">

            <h2>
              {editingRecord
                ? "Edit Performance"
                : "Add Performance"}
            </h2>

            <input
              type="text"
              placeholder="Performance ID"
              value={newRecord.id}
              onChange={(e) =>
                setNewRecord({
                  ...newRecord,
                  id: e.target.value
                })
              }
            />

            <input
              type="text"
              placeholder="Student ID"
              value={newRecord.studentId}
              onChange={(e) =>
                setNewRecord({
                  ...newRecord,
                  studentId: e.target.value
                })
              }
            />

            <input
              type="text"
              placeholder="Student Name"
              value={newRecord.studentName}
              onChange={(e) =>
                setNewRecord({
                  ...newRecord,
                  studentName: e.target.value
                })
              }
            />

            <select
              value={newRecord.course}
              onChange={(e) =>
                setNewRecord({
                  ...newRecord,
                  course: e.target.value
                })
              }
            >
              <option>Database Management System</option>
              <option>Web Technologies</option>
              <option>Data Structures</option>
              <option>Computer Networks</option>
              <option>Software Engineering</option>
            </select>

            <input
              type="number"
              placeholder="Marks Obtained"
              min="0"
              value={newRecord.marks}
              onChange={(e) =>
                setNewRecord({
                  ...newRecord,
                  marks: e.target.value
                })
              }
            />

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
            />

            <div className="form-buttons">

              <button onClick={closeForm}>
                Cancel
              </button>

              <button
                className="add-btn"
                onClick={
                  editingRecord
                    ? handleUpdateRecord
                    : handleAddRecord
                }
              >
                {editingRecord
                  ? "Save Changes"
                  : "Add Marks"}
              </button>

            </div>

          </div>
        )}


        {/* VIEW POPUP */}

        {viewRecord && (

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
                width: "420px",
                background: "white",
                borderRadius: "14px",
                padding: "25px",
                boxShadow: "0 10px 30px rgba(0,0,0,0.25)"
              }}
            >

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between"
                }}
              >

                <h2>
                  Performance Details
                </h2>

                <button
                  onClick={() => setViewRecord(null)}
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
                {viewRecord.studentName}
              </h3>

              <p style={{ color: "#666" }}>
                {viewRecord.studentId}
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
                  {viewRecord.course}
                </div>

                <div>
                  <strong>Marks:</strong>{" "}
                  {viewRecord.marks} / {viewRecord.totalMarks}
                </div>

                <div>
                  <strong>Percentage:</strong>{" "}
                  {getPercentage(
                    viewRecord.marks,
                    viewRecord.totalMarks
                  )}%
                </div>

                <div>
                  <strong>Grade:</strong>{" "}
                  {getGrade(
                    getPercentage(
                      viewRecord.marks,
                      viewRecord.totalMarks
                    )
                  )}
                </div>

              </div>

              <button
                onClick={() => setViewRecord(null)}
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
            value={course}
            onChange={(e) =>
              setCourse(e.target.value)
            }
          >
            <option>All</option>
            <option>Database Management System</option>
            <option>Web Technologies</option>
            <option>Data Structures</option>
            <option>Computer Networks</option>
            <option>Software Engineering</option>
          </select>

        </div>


        {/* TABLE */}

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

              {filteredRecords.map((record) => {

                const percentage = getPercentage(
                  record.marks,
                  record.totalMarks
                );

                const grade = getGrade(percentage);

                return (
                  <tr key={record.id}>

                    <td>

                      <strong>
                        {record.studentName}
                      </strong>

                      <br />

                      <span>
                        {record.studentId}
                      </span>

                    </td>

                    <td>
                      {record.course}
                    </td>

                    <td>
                      {record.marks} / {record.totalMarks}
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
                            handleView(record)
                          }
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          title="Edit"
                          onClick={() =>
                            handleEdit(record)
                          }
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          title="Delete"
                          onClick={() =>
                            handleDelete(record.id)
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

          {filteredRecords.length === 0 && (
            <div className="no-results">
              No performance records found.
            </div>
          )}

        </div>


        {/* FOOTER */}

        <div className="table-footer">

          <span>
            Showing {filteredRecords.length} of{" "}
            {records.length} records
          </span>

        </div>

      </div>

    </Layout>
  );
}

export default TeacherPerformance;