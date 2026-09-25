import Layout from "../components/Layout";
import {
  ClipboardCheck,
  Award,
  FileText,
  Bell,
  BookOpen,
  Clock
} from "lucide-react";

function StudentDashboard() {
  return (
    <Layout role="student">

      <div className="dashboard">

        {/* Header */}

        <div className="dashboard-header">

          <div>
            <h1>Student Dashboard</h1>

            <p>
              Welcome back. Here's your academic overview.
            </p>
          </div>

        </div>


        {/* Stats */}

        <div className="stats">

          <div className="stat-card">

            <div className="stat-icon">
              <ClipboardCheck size={22} />
            </div>

            <div>
              <h3>Attendance</h3>
              <p>85%</p>
            </div>

          </div>


          <div className="stat-card">

            <div className="stat-icon">
              <Award size={22} />
            </div>

            <div>
              <h3>CGPA</h3>
              <p>8.2</p>
            </div>

          </div>


          <div className="stat-card">

            <div className="stat-icon">
              <FileText size={22} />
            </div>

            <div>
              <h3>Assignments</h3>
              <p>8</p>
            </div>

          </div>


          <div className="stat-card">

            <div className="stat-icon">
              <Bell size={22} />
            </div>

            <div>
              <h3>Notifications</h3>
              <p>3</p>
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
                  <strong>
                    Database Management System
                  </strong>

                  <p
                    style={{
                      margin: "4px 0 0",
                      color: "#666"
                    }}
                  >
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
                  <strong>
                    Web Technologies
                  </strong>

                  <p
                    style={{
                      margin: "4px 0 0",
                      color: "#666"
                    }}
                  >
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
                  <strong>
                    Data Structures
                  </strong>

                  <p
                    style={{
                      margin: "4px 0 0",
                      color: "#666"
                    }}
                  >
                    02:00 PM - 03:00 PM
                  </p>
                </div>

              </div>

            </div>

          </div>


          {/* Academic Summary */}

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
              Academic Summary
            </h2>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "18px"
              }}
            >

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between"
                }}
              >
                <span>Current Semester</span>
                <strong>5th</strong>
              </div>


              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between"
                }}
              >
                <span>Total Courses</span>
                <strong>6</strong>
              </div>


              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between"
                }}
              >
                <span>Attendance</span>
                <strong>85%</strong>
              </div>


              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between"
                }}
              >
                <span>Current CGPA</span>
                <strong>8.2</strong>
              </div>


              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between"
                }}
              >
                <span>Pending Assignments</span>
                <strong>8</strong>
              </div>

            </div>

          </div>

        </div>


        {/* Recent Notifications */}

        <div
          style={{
            marginTop: "20px",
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
              gap: "12px"
            }}
          >

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: "12px",
                background: "#f8fafc",
                borderRadius: "10px"
              }}
            >

              <Bell size={19} />

              <div>
                <strong>
                  Mid Semester Exam
                </strong>

                <p
                  style={{
                    margin: "4px 0 0",
                    color: "#666"
                  }}
                >
                  Mid semester examinations begin next week.
                </p>
              </div>

            </div>


            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: "12px",
                background: "#f8fafc",
                borderRadius: "10px"
              }}
            >

              <BookOpen size={19} />

              <div>
                <strong>
                  Assignment Submission
                </strong>

                <p
                  style={{
                    margin: "4px 0 0",
                    color: "#666"
                  }}
                >
                  Submit your DBMS assignment before Friday.
                </p>
              </div>

            </div>

          </div>

        </div>

      </div>

    </Layout>
  );
}

export default StudentDashboard;