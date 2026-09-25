import { useState } from "react";
import Layout from "../components/Layout";
import {
  ClipboardCheck,
  CheckCircle,
  XCircle,
  Save,
  CalendarDays
} from "lucide-react";

function TeacherAttendance() {

  const [course, setCourse] = useState(
    "Database Management System"
  );

  const [date, setDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const [saved, setSaved] = useState(false);

  const [students, setStudents] = useState([
    {
      id: "STU001",
      name: "Rahul Sharma",
      present: true
    },
    {
      id: "STU002",
      name: "Aman Kumar",
      present: true
    },
    {
      id: "STU003",
      name: "Priya Singh",
      present: false
    },
    {
      id: "STU004",
      name: "Arjun Mehta",
      present: true
    },
    {
      id: "STU005",
      name: "Simran Kaur",
      present: false
    },
    {
      id: "STU006",
      name: "Rohit Sharma",
      present: true
    }
  ]);


  const toggleAttendance = (id) => {

    setStudents(
      students.map((student) =>
        student.id === id
          ? {
              ...student,
              present: !student.present
            }
          : student
      )
    );

    setSaved(false);
  };


  const markAllPresent = () => {

    setStudents(
      students.map((student) => ({
        ...student,
        present: true
      }))
    );

    setSaved(false);
  };


  const markAllAbsent = () => {

    setStudents(
      students.map((student) => ({
        ...student,
        present: false
      }))
    );

    setSaved(false);
  };


  const saveAttendance = () => {

    setSaved(true);

    alert(
      `Attendance saved for ${date}\n${course}`
    );
  };


  const presentCount = students.filter(
    (student) => student.present
  ).length;

  const absentCount =
    students.length - presentCount;

  const attendancePercentage =
    students.length > 0
      ? Math.round(
          (presentCount / students.length) * 100
        )
      : 0;


  return (
    <Layout role="teacher">

      <div className="students-page">

        {/* HEADER */}

        <div className="page-header">

          <div>
            <h1>Attendance</h1>

            <p>
              Mark attendance for your assigned classes.
            </p>
          </div>

        </div>


        {/* CLASS + DATE */}

        <div className="filters">

          <select
            value={course}
            onChange={(e) => {
              setCourse(e.target.value);
              setSaved(false);
            }}
          >
            <option>
              Database Management System
            </option>

            <option>
              Web Technologies
            </option>

            <option>
              Data Structures
            </option>

            <option>
              Computer Networks
            </option>

            <option>
              Software Engineering
            </option>
          </select>


          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px"
            }}
          >

            <CalendarDays size={18} />

            <input
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setSaved(false);
              }}
            />

          </div>

        </div>


        {/* ACTION BUTTONS */}

        <div
          style={{
            display: "flex",
            gap: "12px",
            flexWrap: "wrap",
            marginBottom: "20px"
          }}
        >

          <button
            className="add-btn"
            onClick={markAllPresent}
          >
            <CheckCircle size={18} />
            Mark All Present
          </button>


          <button
            onClick={markAllAbsent}
            style={{
              padding: "10px 16px",
              border: "1px solid #ddd",
              borderRadius: "8px",
              background: "white",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "8px"
            }}
          >
            <XCircle size={18} />
            Mark All Absent
          </button>


          <button
            onClick={saveAttendance}
            style={{
              padding: "10px 16px",
              border: "none",
              borderRadius: "8px",
              background: "#111827",
              color: "white",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "8px"
            }}
          >
            <Save size={18} />
            Save Attendance
          </button>

        </div>


        {/* SAVED MESSAGE */}

        {saved && (

          <div
            style={{
              padding: "12px 16px",
              marginBottom: "20px",
              borderRadius: "8px",
              background: "#ecfdf3",
              color: "#15803d",
              border: "1px solid #bbf7d0",
              fontWeight: "500"
            }}
          >
            ✓ Attendance saved successfully for {date}
          </div>

        )}


        {/* SUMMARY */}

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


        {/* STUDENT TABLE */}

        <div className="table-container">

          <table>

            <thead>

              <tr>
                <th>Student ID</th>
                <th>Student Name</th>
                <th>Status</th>
                <th>Action</th>
              </tr>

            </thead>


            <tbody>

              {students.map((student) => (

                <tr key={student.id}>

                  <td>
                    <strong>{student.id}</strong>
                  </td>

                  <td>
                    {student.name}
                  </td>

                  <td>

                    <span
                      className={
                        student.present
                          ? "status active-status"
                          : "status inactive-status"
                      }
                    >
                      {student.present
                        ? "Present"
                        : "Absent"}
                    </span>

                  </td>

                  <td>

                    <button
                      className="add-btn"
                      onClick={() =>
                        toggleAttendance(student.id)
                      }
                    >
                      {student.present
                        ? "Mark Absent"
                        : "Mark Present"}
                    </button>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>


        {/* FOOTER */}

        <div className="table-footer">

          <span>
            Course: {course}
          </span>

          <span>
            {presentCount} Present / {absentCount} Absent
          </span>

        </div>

      </div>

    </Layout>
  );
}

export default TeacherAttendance;