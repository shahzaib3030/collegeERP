import { useState } from "react";
import Layout from "../../components/Layout";
import {
  Search,
  Eye,
  Users
} from "lucide-react";

function TeacherStudents() {

  const [search, setSearch] = useState("");
  const [semester, setSemester] = useState("All");
  const [viewStudent, setViewStudent] = useState(null);

  const students = [
    {
      id: "STU001",
      name: "Rahul Sharma",
      email: "rahul@gmail.com",
      semester: "5th",
      course: "Database Management System",
      attendance: 92,
      marks: 86,
      status: "Active"
    },
    {
      id: "STU002",
      name: "Aman Kumar",
      email: "aman@gmail.com",
      semester: "5th",
      course: "Database Management System",
      attendance: 84,
      marks: 74,
      status: "Active"
    },
    {
      id: "STU003",
      name: "Priya Singh",
      email: "priya@gmail.com",
      semester: "5th",
      course: "Database Management System",
      attendance: 96,
      marks: 92,
      status: "Active"
    },
    {
      id: "STU004",
      name: "Arjun Mehta",
      email: "arjun@gmail.com",
      semester: "5th",
      course: "Database Management System",
      attendance: 71,
      marks: 61,
      status: "Active"
    },
    {
      id: "STU005",
      name: "Simran Kaur",
      email: "simran@gmail.com",
      semester: "5th",
      course: "Database Management System",
      attendance: 88,
      marks: 80,
      status: "Active"
    },
    {
      id: "STU006",
      name: "Rohit Sharma",
      email: "rohit@gmail.com",
      semester: "7th",
      course: "Computer Networks",
      attendance: 90,
      marks: 78,
      status: "Active"
    }
  ];


  const filteredStudents = students.filter((student) => {

    const matchesSearch =
      student.name
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      student.id
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesSemester =
      semester === "All" ||
      student.semester === semester;

    return matchesSearch && matchesSemester;
  });


  const handleView = (student) => {
    setViewStudent(student);
  };


  return (
    <Layout role="teacher">

      <div className="students-page">

        {/* HEADER */}

        <div className="page-header">

          <div>
            <h1>Students</h1>

            <p>
              View students enrolled in your classes.
            </p>
          </div>

        </div>


        {/* SUMMARY */}

        <div className="dashboard-cards">

          <div className="card">

            <Users size={25} />

            <div>
              <h3>Total Students</h3>
              <h2>{students.length}</h2>
            </div>

          </div>


          <div className="card">

            <Users size={25} />

            <div>
              <h3>5th Semester</h3>
              <h2>
                {
                  students.filter(
                    (student) => student.semester === "5th"
                  ).length
                }
              </h2>
            </div>

          </div>


          <div className="card">

            <Users size={25} />

            <div>
              <h3>7th Semester</h3>
              <h2>
                {
                  students.filter(
                    (student) => student.semester === "7th"
                  ).length
                }
              </h2>
            </div>

          </div>


          <div className="card">

            <Users size={25} />

            <div>
              <h3>Average Attendance</h3>
              <h2>
                {
                  Math.round(
                    students.reduce(
                      (total, student) =>
                        total + student.attendance,
                      0
                    ) / students.length
                  )
                }%
              </h2>
            </div>

          </div>

        </div>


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
            value={semester}
            onChange={(e) =>
              setSemester(e.target.value)
            }
          >
            <option>All</option>
            <option>3rd</option>
            <option>5th</option>
            <option>7th</option>
          </select>

        </div>


        {/* STUDENT TABLE */}

        <div className="table-container">

          <table>

            <thead>

              <tr>
                <th>Student ID</th>
                <th>Student</th>
                <th>Semester</th>
                <th>Course</th>
                <th>Attendance</th>
                <th>Marks</th>
                <th>Action</th>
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
                    {student.semester}
                  </td>


                  <td>
                    {student.course}
                  </td>


                  <td>

                    <span
                      className={
                        student.attendance >= 75
                          ? "status active-status"
                          : "status inactive-status"
                      }
                    >
                      {student.attendance}%
                    </span>

                  </td>


                  <td>
                    {student.marks}/100
                  </td>


                  <td>

                    <button
                      title="View Student"
                      onClick={() =>
                        handleView(student)
                      }
                      style={{
                        padding: "8px 12px",
                        border: "1px solid #ddd",
                        borderRadius: "7px",
                        background: "white",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: "6px"
                      }}
                    >
                      <Eye size={16} />
                      View
                    </button>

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


        {/* VIEW STUDENT POPUP */}

        {viewStudent && (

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

                <h2 style={{ margin: 0 }}>
                  Student Details
                </h2>

                <button
                  onClick={() =>
                    setViewStudent(null)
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
                  margin: "20px auto 15px"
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
                  color: "#666",
                  marginTop: 0
                }}
              >
                {viewStudent.email}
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
                  <strong>Student ID:</strong>{" "}
                  {viewStudent.id}
                </div>

                <div>
                  <strong>Semester:</strong>{" "}
                  {viewStudent.semester}
                </div>

                <div>
                  <strong>Course:</strong>{" "}
                  {viewStudent.course}
                </div>

                <div>
                  <strong>Attendance:</strong>{" "}
                  {viewStudent.attendance}%
                </div>

                <div>
                  <strong>Marks:</strong>{" "}
                  {viewStudent.marks}/100
                </div>

                <div>
                  <strong>Status:</strong>{" "}
                  {viewStudent.status}
                </div>

              </div>


              <button
                onClick={() =>
                  setViewStudent(null)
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

      </div>

    </Layout>
  );
}

export default TeacherStudents;