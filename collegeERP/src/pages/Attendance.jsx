import { useState } from "react";
import Layout from "../components/Layout";
import {
  ClipboardCheck,
  CheckCircle,
  XCircle,
  Save,
  CalendarDays
} from "lucide-react";

function Attendance() {

  const [department, setDepartment] = useState("Computer Science");
  const [semester, setSemester] = useState("5th");
  const [course, setCourse] = useState("Database Management System");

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
    }
  ]);


  // TOGGLE ONE STUDENT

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


  // MARK ALL PRESENT

  const markAllPresent = () => {

    setStudents(
      students.map((student) => ({
        ...student,
        present: true
      }))
    );

    setSaved(false);
  };


  // MARK ALL ABSENT

  const markAllAbsent = () => {

    setStudents(
      students.map((student) => ({
        ...student,
        present: false
      }))
    );

    setSaved(false);
  };


  // SAVE ATTENDANCE

  const saveAttendance = () => {

    setSaved(true);

    alert(
      `Attendance saved for ${date}\n${course}\n${department} - ${semester}`
    );
  };


  // COUNTS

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
    <Layout role="admin">

      <div className="students-page">

        {/* HEADER */}

        <div className="page-header">

          <div>
            <h1>Attendance</h1>

            <p>
              Mark and manage student attendance.
            </p>
          </div>

        </div>


        {/* SELECTORS */}

        <div className="filters">

          <select
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value);
              setSaved(false);
            }}
          >
            <option>Computer Science</option>
            <option>Information Technology</option>
            <option>Mechanical</option>
            <option>Electronics</option>
          </select>


          <select
            value={semester}
            onChange={(e) => {
              setSemester(e.target.value);
              setSaved(false);
            }}
          >
            <option>1st</option>
            <option>3rd</option>
            <option>5th</option>
            <option>7th</option>
          </select>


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
              Data Structures
            </option>

            <option>
              Web Technologies
            </option>

            <option>
              Computer Networks
            </option>
          </select>


          {/* DATE */}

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


        {/* QUICK ACTIONS */}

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


        {/* ATTENDANCE SUMMARY */}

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


        {/* ATTENDANCE TABLE */}

        <div className="table-container">

          <table>

            <thead>

              <tr>
                <th>Student ID</th>
                <th>Student Name</th>
                <th>Department</th>
                <th>Semester</th>
                <th>Attendance</th>
                <th>Action</th>
              </tr>

            </thead>


            <tbody>

              {students.map((student) => (

                <tr key={student.id}>

                  <td>
                    <strong>
                      {student.id}
                    </strong>
                  </td>


                  <td>
                    {student.name}
                  </td>


                  <td>
                    {department}
                  </td>


                  <td>
                    {semester}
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
            Attendance for: {date}
          </span>

          <span>
            {presentCount} Present / {absentCount} Absent
          </span>

        </div>

      </div>

    </Layout>
  );
}

export default Attendance;