import { useState } from "react";
import Layout from "../../components/Layout";
import {
  BookOpen,
  Clock,
  User,
  Eye
} from "lucide-react";

function StudentCourses() {

  const [viewCourse, setViewCourse] = useState(null);

  const courses = [
    {
      id: "CSE301",
      name: "Database Management System",
      teacher: "Dr. Rajesh Kumar",
      credits: 4,
      semester: "5th",
      room: "Room 204",
      schedule: "Monday, Wednesday, Friday",
      time: "09:00 AM - 10:00 AM"
    },
    {
      id: "CSE305",
      name: "Web Technologies",
      teacher: "Dr. Neha Sharma",
      credits: 3,
      semester: "5th",
      room: "Lab 2",
      schedule: "Tuesday, Thursday",
      time: "11:00 AM - 12:00 PM"
    },
    {
      id: "CSE201",
      name: "Data Structures",
      teacher: "Amit Verma",
      credits: 4,
      semester: "5th",
      room: "Room 105",
      schedule: "Monday, Wednesday",
      time: "02:00 PM - 03:00 PM"
    },
    {
      id: "CSE401",
      name: "Computer Networks",
      teacher: "Dr. Priya Mehta",
      credits: 4,
      semester: "5th",
      room: "Room 301",
      schedule: "Tuesday, Thursday",
      time: "10:00 AM - 11:00 AM"
    },
    {
      id: "CSE402",
      name: "Software Engineering",
      teacher: "Dr. Rajesh Kumar",
      credits: 3,
      semester: "5th",
      room: "Room 302",
      schedule: "Wednesday, Friday",
      time: "03:00 PM - 04:00 PM"
    },
    {
      id: "CSE403",
      name: "Artificial Intelligence",
      teacher: "Dr. Neha Sharma",
      credits: 3,
      semester: "5th",
      room: "Lab 3",
      schedule: "Monday, Thursday",
      time: "12:00 PM - 01:00 PM"
    }
  ];

  const totalCredits = courses.reduce(
    (total, course) => total + course.credits,
    0
  );

  return (
    <Layout role="student">

      <div className="students-page">

        {/* HEADER */}

        <div className="page-header">

          <div>
            <h1>My Courses</h1>

            <p>
              View your enrolled courses and class schedule.
            </p>
          </div>

        </div>


        {/* SUMMARY */}

        <div className="dashboard-cards">

          <div className="card">

            <BookOpen size={25} />

            <div>
              <h3>Total Courses</h3>
              <h2>{courses.length}</h2>
            </div>

          </div>


          <div className="card">

            <BookOpen size={25} />

            <div>
              <h3>Total Credits</h3>
              <h2>{totalCredits}</h2>
            </div>

          </div>

        </div>


        {/* COURSE CARDS */}

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, 1fr)",
            gap: "20px",
            marginTop: "25px"
          }}
        >

          {courses.map((course) => (

            <div
              key={course.id}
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
                  gap: "15px"
                }}
              >

                <div>

                  <h2 style={{ margin: "0 0 6px" }}>
                    {course.name}
                  </h2>

                  <p
                    style={{
                      margin: 0,
                      color: "#666"
                    }}
                  >
                    {course.id}
                  </p>

                </div>

                <span className="status active-status">
                  {course.credits} Credits
                </span>

              </div>


              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                  marginTop: "20px"
                }}
              >

                <div
                  style={{
                    display: "flex",
                    gap: "10px",
                    alignItems: "center"
                  }}
                >
                  <User size={18} />

                  <span>
                    {course.teacher}
                  </span>
                </div>


                <div
                  style={{
                    display: "flex",
                    gap: "10px",
                    alignItems: "center"
                  }}
                >
                  <BookOpen size={18} />

                  <span>
                    Semester {course.semester}
                  </span>
                </div>


                <div
                  style={{
                    display: "flex",
                    gap: "10px",
                    alignItems: "center"
                  }}
                >
                  <Clock size={18} />

                  <span>
                    {course.schedule}
                  </span>
                </div>

              </div>


              <button
                onClick={() => setViewCourse(course)}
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
                View Details
              </button>

            </div>

          ))}

        </div>


        {/* VIEW COURSE POPUP */}

        {viewCourse && (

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
                  Course Details
                </h2>

                <button
                  onClick={() => setViewCourse(null)}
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
                {viewCourse.name}
              </h3>

              <p style={{ color: "#666" }}>
                {viewCourse.id}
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
                  <strong>Teacher:</strong>{" "}
                  {viewCourse.teacher}
                </div>

                <div>
                  <strong>Credits:</strong>{" "}
                  {viewCourse.credits}
                </div>

                <div>
                  <strong>Semester:</strong>{" "}
                  {viewCourse.semester}
                </div>

                <div>
                  <strong>Room:</strong>{" "}
                  {viewCourse.room}
                </div>

                <div>
                  <strong>Schedule:</strong>{" "}
                  {viewCourse.schedule}
                </div>

                <div>
                  <strong>Time:</strong>{" "}
                  {viewCourse.time}
                </div>

              </div>


              <button
                onClick={() => setViewCourse(null)}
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

export default StudentCourses;