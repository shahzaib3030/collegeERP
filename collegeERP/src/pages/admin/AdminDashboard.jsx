
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../../components/Layout";
import {
  Users,
  GraduationCap,
  BookOpen,
  TrendingUp,
  UserCheck,
  UserX,
  Clock,
  Bell,
  CalendarDays,
  BarChart3,
} from "lucide-react";

const API_URL = `${import.meta.env.VITE_API_URL}`;

function getTodayString() {
  const now = new Date();

  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}

function AdminDashboard() {
  const navigate = useNavigate();

  const [totalStudents, setTotalStudents] = useState(0);
  const [totalTeachers, setTotalTeachers] = useState(0);
  const [totalCourses, setTotalCourses] = useState(0);
const [totalDepartments, setTotalDepartments] = useState(0);
  const [attendancePercentage, setAttendancePercentage] = useState(0);
  const [totalPresent, setTotalPresent] = useState(0);
  const [totalAbsent, setTotalAbsent] = useState(0);

  const [performanceStats, setPerformanceStats] = useState({
    excellent: 0,
    good: 0,
    needsImprovement: 0,
    total: 0,
  });

  const [performanceLoading, setPerformanceLoading] = useState(true);
  const [performanceError, setPerformanceError] = useState("");

  const [activities, setActivities] = useState([]);
  const [activitiesLoading, setActivitiesLoading] = useState(true);
  const [activitiesError, setActivitiesError] = useState("");

  // Load dashboard data.
  useEffect(() => {
    const token = sessionStorage.getItem("token");
    const headers = {
      Authorization: `Bearer ${token || ""}`,
    };

    let cancelled = false;

    const fetchCount = async (endpoint, setCount, label) => {
      try {
        const response = await fetch(`${API_URL}/${endpoint}`, {
          headers,
        });

        if (!response.ok) {
          throw new Error(
            `Failed to fetch ${label}: ${response.status}`
          );
        }

        const data = await response.json();

        const items = Array.isArray(data)
          ? data
          : Array.isArray(data[endpoint])
            ? data[endpoint]
            : [];

        if (!cancelled) {
          setCount(items.length);
        }
      } catch (error) {
        console.error(`Error fetching ${label}:`, error);
      }
    };

    fetchCount("students", setTotalStudents, "students");
    fetchCount("teachers", setTotalTeachers, "teachers");
    fetchCount("courses", setTotalCourses, "courses");
    fetchCount("departments", setTotalDepartments, "departments");

    // Calculate student performance.
    const fetchPerformanceStats = async () => {
      try {
        setPerformanceLoading(true);
        setPerformanceError("");

        const response = await fetch(`${API_URL}/performance`, {
          headers,
        });

        if (!response.ok) {
          throw new Error(
            response.status === 401 || response.status === 403
              ? "Authentication failed. Please log in again."
              : `Failed to fetch performance: ${response.status}`
          );
        }

        const data = await response.json();

        const records = Array.isArray(data)
          ? data
          : Array.isArray(data.performance)
            ? data.performance
            : [];

        const students = new Map();

        records.forEach((record) => {
          const marks = Number(record.marks);
          const totalMarks = Number(record.totalMarks);

          if (
            !Number.isFinite(marks) ||
            !Number.isFinite(totalMarks) ||
            totalMarks <= 0 ||
            marks < 0 ||
            marks > totalMarks
          ) {
            return;
          }

          const studentKey = record.studentId
            ? String(record.studentId).trim()
            : String(record.studentName || "")
                .trim()
                .toLowerCase();

          if (!studentKey) return;

          if (!students.has(studentKey)) {
            students.set(studentKey, {
              totalPercentage: 0,
              assessments: 0,
            });
          }

          const student = students.get(studentKey);

          student.totalPercentage +=
            (marks / totalMarks) * 100;

          student.assessments += 1;
        });

        let excellent = 0;
        let good = 0;
        let needsImprovement = 0;

        students.forEach((student) => {
          const average =
            student.totalPercentage / student.assessments;

          if (average >= 80) {
            excellent += 1;
          } else if (average >= 60) {
            good += 1;
          } else {
            needsImprovement += 1;
          }
        });

        if (!cancelled) {
          setPerformanceStats({
            excellent,
            good,
            needsImprovement,
            total: students.size,
          });
        }
      } catch (error) {
        console.error("Error fetching performance:", error);

        if (!cancelled) {
          setPerformanceError(error.message);
        }
      } finally {
        if (!cancelled) {
          setPerformanceLoading(false);
        }
      }
    };

    fetchPerformanceStats();

    // Load attendance for the selected date.
    const fetchAttendanceForDate = async (selectedDate) => {
      try {
        const response = await fetch(`${API_URL}/attendance`, {
          headers,
        });

        if (!response.ok) {
          throw new Error(
            `Failed to fetch attendance: ${response.status}`
          );
        }

        const data = await response.json();

        const records = Array.isArray(data)
          ? data
          : Array.isArray(data.attendance)
            ? data.attendance
            : [];

        const selectedRecords = records.filter((record) => {
          return (
            String(record.date || "").slice(0, 10) === selectedDate &&
            typeof record.present === "boolean"
          );
        });

        const present = selectedRecords.filter(
          (record) => record.present === true
        ).length;

        const absent = selectedRecords.filter(
          (record) => record.present === false
        ).length;

        const total = present + absent;

        console.log("Dashboard date:", selectedDate);
        console.log("Attendance records received:", records.length);
        console.log("Records for selected date:", selectedRecords.length);
        console.log("Present:", present);
        console.log("Absent:", absent);

        if (!cancelled) {
          setTotalPresent(present);
          setTotalAbsent(absent);

          setAttendancePercentage(
            total > 0 ? Math.round((present / total) * 100) : 0
          );
        }
      } catch (error) {
        console.error("Error fetching attendance:", error);
      }
    };

    const getSelectedDate = () => {
      return (
        localStorage.getItem("attendanceSelectedDate") ||
        getTodayString()
      );
    };

    fetchAttendanceForDate(getSelectedDate());

    const handleAttendanceDateChanged = (event) => {
      const selectedDate =
        event.detail?.date || getSelectedDate();

      localStorage.setItem(
        "attendanceSelectedDate",
        selectedDate
      );

      fetchAttendanceForDate(selectedDate);
    };

    const handleAttendanceUpdated = (event) => {
      const selectedDate =
        event.detail?.date || getSelectedDate();

      localStorage.setItem(
        "attendanceSelectedDate",
        selectedDate
      );

      fetchAttendanceForDate(selectedDate);
    };

    window.addEventListener(
      "attendanceDateChanged",
      handleAttendanceDateChanged
    );

    window.addEventListener(
      "attendanceUpdated",
      handleAttendanceUpdated
    );

    return () => {
      cancelled = true;

      window.removeEventListener(
        "attendanceDateChanged",
        handleAttendanceDateChanged
      );

      window.removeEventListener(
        "attendanceUpdated",
        handleAttendanceUpdated
      );
    };
  }, []);

  // Load recent activities.
  useEffect(() => {
    let cancelled = false;
    let fetching = false;

    const fetchActivities = async () => {
      if (fetching) return;
      fetching = true;

      try {
        const token = sessionStorage.getItem("token");

        if (!token) {
          throw new Error(
            "Please log in again to view recent activities."
          );
        }

        const response = await fetch(`${API_URL}/activities`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load activities."
          );
        }

        const records = Array.isArray(data)
          ? data
          : Array.isArray(data.activities)
            ? data.activities
            : [];

        if (!cancelled) {
          setActivities(records);
          setActivitiesError("");
        }
      } catch (error) {
        console.error("Error fetching activities:", error);

        if (!cancelled) {
          setActivitiesError(
            error.message || "Failed to load activities."
          );
        }
      } finally {
        fetching = false;

        if (!cancelled) {
          setActivitiesLoading(false);
        }
      }
    };

    fetchActivities();

    const handleActivityUpdate = () => {
      fetchActivities();
    };

    window.addEventListener(
      "attendanceUpdated",
      handleActivityUpdate
    );

    window.addEventListener(
      "activityUpdated",
      handleActivityUpdate
    );

    const intervalId = setInterval(fetchActivities, 30000);

    return () => {
      cancelled = true;

      window.removeEventListener(
        "attendanceUpdated",
        handleActivityUpdate
      );

      window.removeEventListener(
        "activityUpdated",
        handleActivityUpdate
      );

      clearInterval(intervalId);
    };
  }, []);

  const getActivityTime = (createdAt) => {
    if (!createdAt) return "Time unavailable";

    const timestamp = new Date(createdAt).getTime();

    if (Number.isNaN(timestamp)) return "Time unavailable";

    const elapsedSeconds = Math.max(
      0,
      Math.floor((Date.now() - timestamp) / 1000)
    );

    if (elapsedSeconds < 60) return "Just now";

    const minutes = Math.floor(elapsedSeconds / 60);

    if (minutes < 60) return `${minutes} min ago`;

    const hours = Math.floor(minutes / 60);

    if (hours < 24) return `${hours} hr ago`;

    const days = Math.floor(hours / 24);

    if (days < 7) {
      return `${days} day${days === 1 ? "" : "s"} ago`;
    }

    return new Date(createdAt).toLocaleDateString("en-IN");
  };

  const getActivityIcon = (category) => {
    switch (category) {
      case "student":
        return GraduationCap;
      case "teacher":
        return Users;
      case "attendance":
        return UserCheck;
      case "course":
        return BookOpen;
      case "department":
        return Users;
      case "performance":
        return BarChart3;
      case "notification":
        return Bell;
      default:
        return Clock;
    }
  };

  const statistics = [
    {
      title: "Total Students",
      value: totalStudents.toLocaleString("en-IN"),
      info: "Registered students",
      icon: GraduationCap,
    },
    {
      title: "Total Teachers",
      value: totalTeachers.toLocaleString("en-IN"),
      info: "Registered teachers",
      icon: Users,
    },
    {
      title: "Courses",
      value: totalCourses.toLocaleString("en-IN"),
      info: "Registered courses",
      icon: BookOpen,
    },
    {
  title: "Total Departments",
  value: totalDepartments.toLocaleString("en-IN"),
  info: "Registered departments",
  icon: GraduationCap,
},
  ];
  

  const currentDate = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const getPerformancePercentage = (count) => {
    if (performanceStats.total === 0) return 0;

    return Math.round(
      (count / performanceStats.total) * 100
    );
  };

  return (
    <Layout role="admin">
      <div className="dashboard">
        <div className="dashboard-header">
          <div>
            <h1>Admin Dashboard</h1>
            <p>Here's an overview of your college today.</p>
          </div>

          <div className="date-box">
            <CalendarDays size={18} />
            {currentDate}
          </div>
        </div>

        <div className="stats">
          {statistics.map((stat) => {
            const Icon = stat.icon;

            return (
              <div className="stat-card" key={stat.title}>
                <div className="stat-icon">
                  <Icon size={22} />
                </div>

                <div>
                  <span>{stat.title}</span>
                  <h2>{stat.value}</h2>
                  <small>{stat.info}</small>
                </div>
              </div>
            );
          })}
        </div>

        <div className="dashboard-grid">
          <div className="dashboard-panel">
            <div className="panel-header">
              <div>
                <h3>Today's Attendance</h3>
                <p>Overall student attendance</p>
              </div>

              <TrendingUp size={20} />
            </div>

            <div className="attendance-number">
              <strong>{attendancePercentage}%</strong>
              <span>Average Attendance</span>
            </div>

            <div className="attendance-bar">
              <div
                className="attendance-fill"
                style={{
                  width: `${attendancePercentage}%`,
                }}
              />
            </div>

            <div className="attendance-details">
              <div>
                <UserCheck size={18} />
                <span>Present</span>
                <strong>
                  {totalPresent.toLocaleString("en-IN")}
                </strong>
              </div>

              <div>
                <UserX size={18} />
                <span>Absent</span>
                <strong>
                  {totalAbsent.toLocaleString("en-IN")}
                </strong>
              </div>
            </div>
          </div>

          <div className="dashboard-panel">
            <div className="panel-header">
              <div>
                <h3>Recent Activity</h3>
                <p>Latest system activities</p>
              </div>

              <Bell size={20} />
            </div>

            <div className="activity-list">
              {activitiesLoading ? (
                <p>Loading recent activities...</p>
              ) : activitiesError ? (
                <p>{activitiesError}</p>
              ) : activities.length === 0 ? (
                <p>No recent activities yet.</p>
              ) : (
                activities.map((activity) => {
                  const Icon = getActivityIcon(activity.category);

                  return (
                    <div
                      className="activity"
                      key={activity._id}
                    >
                      <div className="activity-icon">
                        <Icon size={18} />
                      </div>

                      <div>
                        <strong>{activity.action}</strong>
                        <p>{activity.description}</p>

                        {activity.performedBy && (
                          <small>
                            By {activity.performedBy}
                          </small>
                        )}
                      </div>

                      <span>
                        {getActivityTime(activity.createdAt)}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <div className="dashboard-grid">
          <div className="dashboard-panel">
            <div className="panel-header">
              <div>
                <h3>Student Performance</h3>
                <p>Overall academic performance</p>
              </div>

              <BarChart3 size={20} />
            </div>

            {performanceLoading ? (
              <p>Loading student performance...</p>
            ) : performanceError ? (
              <p>{performanceError}</p>
            ) : performanceStats.total === 0 ? (
              <p>
                No performance records found. Add students' marks
                in the Performance section to see statistics here.
              </p>
            ) : (
              <>
                <p>
                  Based on {performanceStats.total} student
                  {performanceStats.total === 1 ? "" : "s"} with
                  recorded marks.
                </p>

                <div className="attendance-details">
                  <div>
                    <GraduationCap size={18} />
                    <span>Excellent</span>
                    <strong>
                      {getPerformancePercentage(
                        performanceStats.excellent
                      )}%
                    </strong>
                  </div>

                  <div>
                    <TrendingUp size={18} />
                    <span>Good</span>
                    <strong>
                      {getPerformancePercentage(
                        performanceStats.good
                      )}%
                    </strong>
                  </div>

                  <div>
                    <Clock size={18} />
                    <span>Needs Improvement</span>
                    <strong>
                      {getPerformancePercentage(
                        performanceStats.needsImprovement
                      )}%
                    </strong>
                  </div>
                </div>
              </>
            )}
          </div>

          
        </div>

        <div className="dashboard-panel">
          <div className="panel-header">
            <div>
              <h3>Quick Actions</h3>
              <p>Frequently used administrator tools</p>
            </div>
          </div>

          <div className="quick-actions">
            <button
              onClick={() => navigate("/admin/students")}
            >
              <GraduationCap size={22} />
              <span>Manage Students</span>
            </button>

            <button
              onClick={() => navigate("/admin/teachers")}
            >
              <Users size={22} />
              <span>Manage Teachers</span>
            </button>

            <button
              onClick={() => navigate("/admin/courses")}
            >
              <BookOpen size={22} />
              <span>Manage Courses</span>
            </button>

            <button
              onClick={() => navigate("/admin/attendance")}
            >
              <BarChart3 size={22} />
              <span>Attendance Analytics</span>
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default AdminDashboard;
