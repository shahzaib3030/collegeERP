import { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import {
  BookOpen,
  Users,
  ClipboardCheck,
  Bell,
} from "lucide-react";

const API_URL = `${import.meta.env.VITE_API_URL}`;

function getToday() {
  const now = new Date();
  const localDate = new Date(
    now.getTime() - now.getTimezoneOffset() * 60000
  );

  return localDate.toISOString().slice(0, 10);
}

function getStoredAttendanceRange() {
  const today = getToday();
  const monthStart = `${today.slice(0, 7)}-01`;

  return {
    start: localStorage.getItem("attendanceRangeStart") || monthStart,
    end: localStorage.getItem("attendanceRangeEnd") || today,
  };
}

function TeacherDashboard() {
  const [stats, setStats] = useState({
    classes: null,
    students: null,
    attendance: null,
  });

  const [dateRange, setDateRange] = useState(getStoredAttendanceRange);
  const [notifications, setNotifications] = useState([]);
  const [dashboardError, setDashboardError] = useState("");
  const [notificationError, setNotificationError] = useState("");

  useEffect(() => {
    const headers = {
      Authorization: `Bearer ${sessionStorage.getItem("token") || ""}`,
    };

    const loadDashboard = async () => {
      try {
        setDashboardError("");

        const response = await fetch(`${API_URL}/courses`, { headers });

        if (!response.ok) {
          throw new Error("Could not load your assigned courses.");
        }

        const courses = await response.json();

        const activeCourses = courses.filter(
          (course) => course.status === "Active"
        );

        const courseGroups = [
          ...new Map(
            activeCourses.map((course) => [
              `${course.department}|${parseInt(course.semester, 10)}`,
              {
                department: course.department,
                semester: parseInt(course.semester, 10),
              },
            ])
          ).values(),
        ];

        const validRange =
          dateRange.start &&
          dateRange.end &&
          dateRange.start <= dateRange.end;

        const [studentResults, attendanceResults] = await Promise.all([
          Promise.all(
            courseGroups.map(async (group) => {
              const params = new URLSearchParams({
                department: group.department,
                semester: String(group.semester),
              });

              const result = await fetch(
                `${API_URL}/attendance/students?${params}`,
                { headers }
              );

              if (!result.ok) {
                throw new Error("Could not load student data.");
              }

              return result.json();
            })
          ),

          Promise.all(
            activeCourses.map(async (course) => {
              const params = new URLSearchParams({
                course: course.name,
              });

              const result = await fetch(
                `${API_URL}/attendance?${params}`,
                { headers }
              );

              if (!result.ok) {
                throw new Error("Could not load attendance data.");
              }

              const records = await result.json();
              const courseSemester = parseInt(course.semester, 10);

              if (!Array.isArray(records)) {
                throw new Error("Unexpected attendance data from the server.");
              }

              if (!validRange) return [];

              return records.filter(
                (record) =>
                  record.date >= dateRange.start &&
                  record.date <= dateRange.end &&
                  parseInt(record.semester, 10) === courseSemester
              );
            })
          ),
        ]);

        const uniqueStudents = new Map();

        studentResults.flat().forEach((student) => {
          if (student.id) {
            uniqueStudents.set(student.id, student);
          }
        });

        const attendanceRecords = attendanceResults.flat();

        const presentCount = attendanceRecords.filter(
          (record) => record.present === true
        ).length;

        const attendancePercentage =
          validRange && attendanceRecords.length > 0
            ? Math.round(
                (presentCount / attendanceRecords.length) * 100
              )
            : null;

        setStats({
          classes: activeCourses.length,
          students: uniqueStudents.size,
          attendance: attendancePercentage,
        });
      } catch (error) {
        setDashboardError(error.message);
      }
    };

    const loadNotifications = async () => {
      try {
        setNotificationError("");

        const response = await fetch(`${API_URL}/notifications`, {
          headers,
        });

        if (!response.ok) {
          throw new Error("Could not load notifications.");
        }

        const data = await response.json();

        setNotifications(
          data
            .filter(
              (notification) =>
                notification.target === "All" ||
                notification.target === "Teachers"
            )
            .slice(0, 5)
        );
      } catch (error) {
        setNotificationError(error.message);
      }
    };

    const handleDateRangeChanged = (event) => {
      const range = event.detail || getStoredAttendanceRange();

      setDateRange({
        start: range.start || "",
        end: range.end || "",
      });
    };

    const handleStorageChanged = (event) => {
      if (
        event.key === "attendanceRangeStart" ||
        event.key === "attendanceRangeEnd"
      ) {
        setDateRange(getStoredAttendanceRange());
      }
    };

    loadDashboard();
    loadNotifications();

    window.addEventListener(
      "attendanceDateRangeChanged",
      handleDateRangeChanged
    );
    window.addEventListener("storage", handleStorageChanged);

    return () => {
      window.removeEventListener(
        "attendanceDateRangeChanged",
        handleDateRangeChanged
      );
      window.removeEventListener("storage", handleStorageChanged);
    };
  }, [dateRange.start, dateRange.end]);

  const formatDate = (date) => {
    if (!date) return "";

    const parsedDate = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) return "";

    return parsedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const validRange =
    dateRange.start &&
    dateRange.end &&
    dateRange.start <= dateRange.end;

  return (
    <Layout role="teacher">
      <div className="dashboard">
        <div className="dashboard-header">
          <div>
            <h1>Teacher Dashboard</h1>
            <p>Welcome back. Here's an overview of your classes.</p>
          </div>
        </div>

        {dashboardError && (
          <p style={{ color: "#dc2626" }}>{dashboardError}</p>
        )}

        <div className="stats">
          <div className="stat-card">
            <div className="stat-icon">
              <BookOpen size={22} />
            </div>
            <div>
              <h3>My Classes</h3>
              <p>{stats.classes ?? "—"}</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <Users size={22} />
            </div>
            <div>
              <h3>Total Students</h3>
              <p>{stats.students ?? "—"}</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <ClipboardCheck size={22} />
            </div>
            <div>
              <h3>Average Attendance</h3>
              <p>
                {stats.attendance === null
                  ? "—"
                  : `${stats.attendance}%`}
              </p>
              <small style={{ color: "#666" }}>
                {validRange
                  ? `${formatDate(dateRange.start)} – ${formatDate(dateRange.end)}`
                  : "Choose a valid date range on the Attendance page"}
              </small>
            </div>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr",
            gap: "20px",
            marginTop: "25px",
          }}
        >
          <div
            style={{
              background: "white",
              border: "1px solid #e5e7eb",
              borderRadius: "14px",
              padding: "22px",
              boxShadow: "0 4px 14px rgba(0,0,0,0.05)",
            }}
          >
            <h2 style={{ marginTop: 0 }}>Recent Notifications</h2>

            {notificationError && (
              <p style={{ color: "#dc2626" }}>{notificationError}</p>
            )}

            {!notificationError && notifications.length === 0 && (
              <p style={{ color: "#666" }}>No notifications available.</p>
            )}

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "15px",
              }}
            >
              {notifications.map((notification) => (
                <div
                  key={notification._id}
                  style={{
                    display: "flex",
                    gap: "12px",
                    padding: "12px",
                    background: "#f8fafc",
                    borderRadius: "10px",
                  }}
                >
                  <Bell size={20} />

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
      </div>
    </Layout>
  );
}

export default TeacherDashboard;