import { useState } from "react";
import Layout from "../../components/Layout";
import {
  BookOpen,
  Users,
  Clock,
  Eye
} from "lucide-react";

function TeacherClasses() {

  const [selectedClass, setSelectedClass] = useState(null);

  const classes = [
    {
      id: "CLS001",
      course: "Database Management System",
      code: "CSE301",
      department: "Computer Science",
      semester: "5th",
      students: 48,
      room: "Room 204",
      time: "09:00 AM - 10:00 AM",
      schedule: "Monday, Wednesday, Friday"
    },
    {
      id: "CLS002",
      course: "Web Technologies",
      code: "CSE305",
      department: "Computer Science",
      semester: "5th",
      students: 42,
      room: "Lab 2",
      time: "11:00 AM - 12:00 PM",
      schedule: "Tuesday, Thursday"
    },
    {
      id: "CLS003",
      course: "Data Structures",
      code: "CSE201",
      department: "Computer Science",
      semester: "3rd",
      students: 51,
      room: "Room 105",
      time: "02:00 PM - 03:00 PM",
      schedule: "Monday, Wednesday"
    },
    {
      id: "CLS004",
      course: "Computer Networks",
      code: "CSE401",
      department: "Computer Science",
      semester: "7th",
      students: 38,
      room: "Room 301",
      time: "10:00 AM - 11:00 AM",
      schedule: "Tuesday, Thursday"
    },
    {
      id: "CLS005",
      course: "Software Engineering",
      code: "CSE402",
      department: "Computer Science",
      semester: "7th",
      students: 35,
      room: "Room 302",
      time: "03:00 PM - 04:00 PM",
      schedule: "Wednesday, Friday"
    }
  ];

  const handleView = (item) => {
    setSelectedClass(item);
  };

  return (
    <Layout role="teacher">

      <div className="students-page">

        {/* HEADER */}

        <div className="page-header">

          <div>
            <h1>My Classes</h1>

            <p>
              View and manage the classes assigned to you.
            </p>
          </div>

        </div>


        {/* SUMMARY */}

        <div className="dashboard-cards">

          <div className="card">

            <BookOpen size={25} />

            <div>
              <h3>Total Classes</h3>
              <h2>{classes.length}</h2>
            </div>

          </div>


          <div className="card">

            <Users size={25} />

            <div>
              <h3>Total Students</h3>
              <h2>
                {classes.reduce(
                  (total, item) => total + item.students,
                  0
                )}
              </h2>
            </div>

          </div>


          <div className="card">

            <Clock size={25} />

            <div>
              <h3>Today's Classes</h3>
              <h2>3</h2>
            </div>

          </div>

        </div>


        {/* CLASS CARDS */}

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, 1fr)",
            gap: "20px",
            marginTop: "25px"
          }}
        >

          {classes.map((item) => (

            <div
              key={item.id}
              style={{
                background: "white",
                border: "1px solid #e5e7eb",
                borderRadius: "14px",
                padding: "22px",
                boxShadow: "0 4px 14px rgba(0,0,0,0.05)"
              }}
            >

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  gap: "15px"
                }}
              >

                <div>

                  <h2
                    style={{
                      margin: "0 0 6px"
                    }}
                  >
                    {item.course}
                  </h2>

                  <p
                    style={{
                      margin: 0,
                      color: "#666"
                    }}
                  >
                    {item.code}
                  </p>

                </div>

                <span className="status active-status">
                  Active
                </span>

              </div>


              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "15px",
                  marginTop: "20px"
                }}
              >

                <div>
                  <strong>Department</strong>
                  <p style={{ margin: "5px 0 0", color: "#666" }}>
                    {item.department}
                  </p>
                </div>

                <div>
                  <strong>Semester</strong>
                  <p style={{ margin: "5px 0 0", color: "#666" }}>
                    {item.semester}
                  </p>
                </div>

                <div>
                  <strong>Students</strong>
                  <p style={{ margin: "5px 0 0", color: "#666" }}>
                    {item.students}
                  </p>
                </div>

                <div>
                  <strong>Room</strong>
                  <p style={{ margin: "5px 0 0", color: "#666" }}>
                    {item.room}
                  </p>
                </div>

              </div>


              <div
                style={{
                  marginTop: "18px",
                  padding: "12px",
                  background: "#f8fafc",
                  borderRadius: "9px"
                }}
              >

                <strong>Schedule</strong>

                <p
                  style={{
                    margin: "5px 0",
                    color: "#666"
                  }}
                >
                  {item.schedule}
                </p>

                <p
                  style={{
                    margin: 0,
                    color: "#666"
                  }}
                >
                  {item.time}
                </p>

              </div>


              <button
                onClick={() => handleView(item)}
                style={{
                  marginTop: "18px",
                  padding: "10px 15px",
                  border: "1px solid #ddd",
                  borderRadius: "8px",
                  background: "white",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px"
                }}
              >
                <Eye size={17} />
                View Class
              </button>

            </div>

          ))}

        </div>


        {/* VIEW CLASS POPUP */}

        {selectedClass && (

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
                width: "430px",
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
                  Class Details
                </h2>

                <button
                  onClick={() => setSelectedClass(null)}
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


              <h3 style={{ marginTop: "25px" }}>
                {selectedClass.course}
              </h3>

              <p style={{ color: "#666" }}>
                {selectedClass.code}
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
                  <strong>Department:</strong>{" "}
                  {selectedClass.department}
                </div>

                <div>
                  <strong>Semester:</strong>{" "}
                  {selectedClass.semester}
                </div>

                <div>
                  <strong>Students:</strong>{" "}
                  {selectedClass.students}
                </div>

                <div>
                  <strong>Room:</strong>{" "}
                  {selectedClass.room}
                </div>

                <div>
                  <strong>Schedule:</strong>{" "}
                  {selectedClass.schedule}
                </div>

                <div>
                  <strong>Time:</strong>{" "}
                  {selectedClass.time}
                </div>

              </div>


              <button
                onClick={() => setSelectedClass(null)}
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

export default TeacherClasses;