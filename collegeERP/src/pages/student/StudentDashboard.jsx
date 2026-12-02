
import { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import TodayClasses from "../../components/TodayClasses";
import {
  ClipboardCheck,
  Award,
  FileText,
  Bell,
  BookOpen
} from "lucide-react";

const API_URL = "http://localhost:5000/api/notifications";

function StudentDashboard() {
  const [notifications, setNotifications] = useState([]);
  const [notificationError, setNotificationError] = useState("");

  useEffect(() => {
    const loadNotifications = async () => {
      try {
        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Could not load notifications.");
        }

        const data = await response.json();

        const studentNotifications = data.filter(
          (notification) =>
            notification.target === "All" ||
            notification.target === "Students"
        );

        setNotifications(studentNotifications);
      } catch (error) {
        setNotificationError(error.message);
      }
    };

    loadNotifications();
  }, []);

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  return (
    <Layout role="student">
      <div className="dashboard">
        <div className="dashboard-header">
          <div>
            <h1>Student Dashboard</h1>
            <p>Welcome back. Here's your academic overview.</p>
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
              <p>{notifications.length}</p>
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
          <TodayClasses />

          <div
            style={{
              background: "white",
              border: "1px solid #e5e7eb",
              borderRadius: "14px",
              padding: "22px",
              boxShadow: "0 4px 14px rgba(0,0,0,0.05)"
            }}
          >
            <h2 style={{ marginTop: 0 }}>Academic Summary</h2>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "18px"
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Current Semester</span>
                <strong>5th</strong>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Total Courses</span>
                <strong>6</strong>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Attendance</span>
                <strong>85%</strong>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Current CGPA</span>
                <strong>8.2</strong>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Pending Assignments</span>
                <strong>8</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Notifications from MongoDB */}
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
          <h2 style={{ marginTop: 0 }}>Recent Notifications</h2>

          {notificationError && (
            <p style={{ color: "#dc2626" }}>{notificationError}</p>
          )}

          {!notificationError && notifications.length === 0 && (
            <p style={{ color: "#666" }}>
              No notifications available.
            </p>
          )}

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "12px"
            }}
          >
            {notifications.map((notification) => (
              <div
                key={notification._id}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "12px",
                  padding: "12px",
                  background: "#f8fafc",
                  borderRadius: "10px"
                }}
              >
                {notification.type === "Exam" ? (
                  <BookOpen size={19} />
                ) : (
                  <Bell size={19} />
                )}

                <div>
                  <strong>{notification.title}</strong>

                  <p
                    style={{
                      margin: "4px 0",
                      color: "#666",
                      lineHeight: "1.5"
                    }}
                  >
                    {notification.message}
                  </p>

                  <span style={{ color: "#999", fontSize: "12px" }}>
                    {notification.type || "General"}
                    {notification.createdAt
                      ? ` · ${formatDate(notification.createdAt)}`
                      : ""}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default StudentDashboard;
