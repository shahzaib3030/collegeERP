
import { useEffect, useState } from "react";
import Layout from "../../components/Layout";
// import TodayClasses from "../../components/TodayClasses";
import {
  ClipboardCheck,
  Award,
  Bell,
  BookOpen,
  User,
} from "lucide-react";

const API_URL = `${import.meta.env.VITE_API_URL}`;

const getAuthHeaders = () => ({
  Authorization: `Bearer ${sessionStorage.getItem("token") || ""}`,
});

async function fetchData(url) {
  const response = await fetch(url, {
    headers: getAuthHeaders(),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Failed to load data.");
  }

  return data;
}

function formatSemester(value) {
  const number = Number.parseInt(value, 10);

  if (!number) return "—";

  const suffix =
    number % 100 >= 11 && number % 100 <= 13
      ? "th"
      : number % 10 === 1
        ? "st"
        : number % 10 === 2
          ? "nd"
          : number % 10 === 3
            ? "rd"
            : "th";

  return `${number}${suffix}`;
}

function StudentDashboard() {
  const [student, setStudent] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [performance, setPerformance] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState("");
  const [attendanceError, setAttendanceError] = useState("");
  const [performanceError, setPerformanceError] = useState("");
  const [notificationError, setNotificationError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      setLoading(true);

      const results = await Promise.allSettled([
        fetchData(`${API_URL}/students/me`),
        fetchData(`${API_URL}/attendance`),
        fetchData(`${API_URL}/performance`),
        fetchData(`${API_URL}/notifications`),
      ]);

      if (cancelled) return;

      const [
        profileResult,
        attendanceResult,
        performanceResult,
        notificationResult,
      ] = results;

      if (profileResult.status === "fulfilled") {
        setStudent(profileResult.value.student);
        setProfileError("");
      } else {
        setProfileError(profileResult.reason.message);
      }

      if (attendanceResult.status === "fulfilled") {
        const data = attendanceResult.value;

        setAttendance(
          Array.isArray(data) ? data : data.attendance || []
        );
        setAttendanceError("");
      } else {
        setAttendance([]);
        setAttendanceError(attendanceResult.reason.message);
      }

      if (performanceResult.status === "fulfilled") {
        const data = performanceResult.value;

        setPerformance(
          Array.isArray(data) ? data : data.performance || []
        );
        setPerformanceError("");
      } else {
        setPerformance([]);
        setPerformanceError(performanceResult.reason.message);
      }

      if (notificationResult.status === "fulfilled") {
        const data = notificationResult.value;

        const notificationList = Array.isArray(data)
          ? data
          : data.notifications || [];

        setNotifications(
          notificationList.filter(
            (notification) =>
              notification.target === "All" ||
              notification.target === "Students"
          )
        );

        setNotificationError("");
      } else {
        setNotifications([]);
        setNotificationError(notificationResult.reason.message);
      }

      setLoading(false);
    }

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, []);

  const presentCount = attendance.filter(
    (record) => record.present === true
  ).length;

  const attendancePercentage = attendance.length
    ? Math.round((presentCount / attendance.length) * 100)
    : null;

  const totalMarks = performance.reduce(
    (total, record) => total + Number(record.totalMarks || 0),
    0
  );

  const obtainedMarks = performance.reduce(
    (total, record) => total + Number(record.marks || 0),
    0
  );

  const averageMarks =
    totalMarks > 0
      ? Math.round((obtainedMarks / totalMarks) * 100)
      : null;

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const statCards = [
    {
      title: "Attendance",
      value:
        attendanceError
          ? "Unavailable"
          : attendancePercentage === null
            ? "No records"
            : `${attendancePercentage}%`,
      icon: <ClipboardCheck size={22} />,
    },
    {
      title: "Average Marks",
      value:
        performanceError
          ? "Unavailable"
          : averageMarks === null
            ? "No records"
            : `${averageMarks}%`,
      icon: <Award size={22} />,
    },
   {
  title: "Performance Records",
  value: performanceError ? "Unavailable" : performance.length,
  icon: <BookOpen size={22} />,
},
    {
      title: "Notifications",
      value: notifications.length,
      icon: <Bell size={22} />,
    },
  ];

  return (
    <Layout role="student">
      <div className="dashboard">
        <div className="dashboard-header">
          <div>
            <h1>Student Dashboard</h1>
            <p>
              Welcome back, {student?.name || "Student"}!
              Here's your academic overview.
            </p>
          </div>
        </div>

        {profileError && (
          <div
            role="alert"
            style={{
              padding: "12px",
              marginBottom: "18px",
              background: "#fef2f2",
              color: "#b91c1c",
              borderRadius: "8px",
            }}
          >
            {profileError}
          </div>
        )}

        {loading ? (
          <p>Loading your dashboard...</p>
        ) : (
          <>
            {/* Student Profile */}
            {student && (
              <div
                style={{
                  background: "white",
                  border: "1px solid #e5e7eb",
                  borderRadius: "14px",
                  padding: "20px",
                  marginBottom: "20px",
                  display: "flex",
                  alignItems: "center",
                  gap: "15px",
                }}
              >
                <div
                  style={{
                    width: "55px",
                    height: "55px",
                    borderRadius: "50%",
                    background: "#e8eefc",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <User size={27} />
                </div>

                <div>
                  <h2 style={{ margin: "0 0 5px" }}>
                    {student.name}
                  </h2>
                  <p style={{ margin: 0, color: "#666" }}>
                    {student.studentId} · {student.department}
                  </p>
                  <p style={{ margin: "5px 0 0", color: "#666" }}>
                    Semester: {formatSemester(student.semester)}
                  </p>
                </div>
              </div>
            )}

            {/* Statistics */}
            <div className="stats">
              {statCards.map((card) => (
                <div className="stat-card" key={card.title}>
                  <div className="stat-icon">
                    {card.icon}
                  </div>

                  <div>
                    <h3>{card.title}</h3>
                    <p>{card.value}</p>
                  </div>
                </div>
              ))}
            </div>


            {/* Recent Notifications */}
            <div
              style={{
                marginTop: "20px",
                background: "white",
                border: "1px solid #e5e7eb",
                borderRadius: "14px",
                padding: "22px",
                boxShadow: "0 4px 14px rgba(0,0,0,0.05)",
              }}
            >
              <h2 style={{ marginTop: 0 }}>
                Recent Notifications
              </h2>

              {notificationError && (
                <p style={{ color: "#dc2626" }}>
                  {notificationError}
                </p>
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
                  gap: "12px",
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
                      borderRadius: "10px",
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
                          lineHeight: "1.5",
                        }}
                      >
                        {notification.message}
                      </p>

                      <span
                        style={{
                          color: "#999",
                          fontSize: "12px",
                        }}
                      >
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
          </>
        )}
      </div>
    </Layout>
  );
}

export default StudentDashboard;
