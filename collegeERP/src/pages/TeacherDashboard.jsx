import Layout from "../components/Layout";
import {
  BookOpen,
  Users,
  ClipboardCheck,
  FileText,
  Clock,
  Bell
} from "lucide-react";

function TeacherDashboard() {
  return (
    <Layout role="teacher">

      <div className="dashboard">

        {/* Header */}

        <div className="dashboard-header">

          <div>
            <h1>Teacher Dashboard</h1>

            <p>
              Welcome back. Here's an overview of your classes.
            </p>
          </div>

        </div>


        {/* Stats */}

        <div className="stats">

          <div className="stat-card">

            <div className="stat-icon">
              <BookOpen size={22} />
            </div>

            <div>
              <h3>My Classes</h3>
              <p>6</p>
            </div>

          </div>


          <div className="stat-card">

            <div className="stat-icon">
              <Users size={22} />
            </div>

            <div>
              <h3>Total Students</h3>
              <p>240</p>
            </div>

          </div>


          <div className="stat-card">

            <div className="stat-icon">
              <ClipboardCheck size={22} />
            </div>

            <div>
              <h3>Average Attendance</h3>
              <p>87%</p>
            </div>

          </div>


          <div className="stat-card">

            <div className="stat-icon">
              <FileText size={22} />
            </div>

            <div>
              <h3>Assignments</h3>
              <p>12</p>
            </div>

          </div>

        </div>


        {/* Lower Section */}

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "20px",
            marginTop: "25px"
          }}
        >

          {/* Today's Classes */}

          <div
            style={{
              background: "white",
              border: "1px solid #e5e7eb",
              borderRadius: "14px",
              padding: "22px",
              boxShadow: "0 4px 14px rgba(0,0,0,0.05)"
            }}
          >

            <h2 style={{ marginTop: 0 }}>
              Today's Classes
            </h2>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "15px"
              }}
            >

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "14px",
                  padding: "12px",
                  background: "#f8fafc",
                  borderRadius: "10px"
                }}
              >

                <Clock size={20} />

                <div>
                  <strong>Database Management System</strong>
                  <p style={{ margin: "4px 0 0", color: "#666" }}>
                    09:00 AM - 10:00 AM
                  </p>
                </div>

              </div>


              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "14px",
                  padding: "12px",
                  background: "#f8fafc",
                  borderRadius: "10px"
                }}
              >

                <Clock size={20} />

                <div>
                  <strong>Web Technologies</strong>
                  <p style={{ margin: "4px 0 0", color: "#666" }}>
                    11:00 AM - 12:00 PM
                  </p>
                </div>

              </div>


              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "14px",
                  padding: "12px",
                  background: "#f8fafc",
                  borderRadius: "10px"
                }}
              >

                <Clock size={20} />

                <div>
                  <strong>Data Structures</strong>
                  <p style={{ margin: "4px 0 0", color: "#666" }}>
                    02:00 PM - 03:00 PM
                  </p>
                </div>

              </div>

            </div>

          </div>


          {/* Notifications */}

          <div
            style={{
              background: "white",
              border: "1px solid #e5e7eb",
              borderRadius: "14px",
              padding: "22px",
              boxShadow: "0 4px 14px rgba(0,0,0,0.05)"
            }}
          >

            <h2 style={{ marginTop: 0 }}>
              Recent Notifications
            </h2>


            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "15px"
              }}
            >

              <div
                style={{
                  display: "flex",
                  gap: "12px",
                  padding: "12px",
                  background: "#f8fafc",
                  borderRadius: "10px"
                }}
              >

                <Bell size={20} />

                <div>
                  <strong>Attendance Reminder</strong>

                  <p
                    style={{
                      margin: "4px 0 0",
                      color: "#666"
                    }}
                  >
                    Please update today's attendance.
                  </p>
                </div>

              </div>


              <div
                style={{
                  display: "flex",
                  gap: "12px",
                  padding: "12px",
                  background: "#f8fafc",
                  borderRadius: "10px"
                }}
              >

                <FileText size={20} />

                <div>
                  <strong>Assignment Submission</strong>

                  <p
                    style={{
                      margin: "4px 0 0",
                      color: "#666"
                    }}
                  >
                    12 assignments are waiting for review.
                  </p>
                </div>

              </div>

            </div>

          </div>

        </div>

      </div>

    </Layout>
  );
}

export default TeacherDashboard;