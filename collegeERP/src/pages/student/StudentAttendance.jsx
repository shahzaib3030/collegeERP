
import { useEffect, useMemo, useState } from "react";
import Layout from "../../components/Layout";
import {
  ClipboardCheck,
  CheckCircle,
  XCircle,
} from "lucide-react";

const API_URL = `${import.meta.env.VITE_API_URL}/attendance`;

const getAuthHeaders = () => ({
  Authorization: `Bearer ${sessionStorage.getItem("token") || ""}`,
});

function StudentAttendance() {
  const [attendance, setAttendance] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadAttendance() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(API_URL, {
          headers: getAuthHeaders(),
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            data.message || "Could not load attendance records."
          );
        }

        const records = Array.isArray(data)
          ? data
          : data.attendance || [];

        if (!cancelled) {
          setAttendance(records);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Failed to load attendance.");
          setAttendance([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadAttendance();

    return () => {
      cancelled = true;
    };
  }, []);

  // Group attendance records by course.
  const subjects = useMemo(() => {
    const grouped = new Map();

    attendance.forEach((record) => {
      const courseName = record.course || "Other";

      if (!grouped.has(courseName)) {
        grouped.set(courseName, {
          subject: courseName,
          attended: 0,
          total: 0,
        });
      }

      const subject = grouped.get(courseName);

      subject.total += 1;

      if (record.present === true) {
        subject.attended += 1;
      }
    });

    return Array.from(grouped.values());
  }, [attendance]);

  const courseOptions = useMemo(
    () => [...new Set(subjects.map((subject) => subject.subject))],
    [subjects]
  );

  const filteredSubjects = subjects.filter(
    (subject) =>
      selectedCourse === "All" ||
      subject.subject === selectedCourse
  );

  const totalAttended = filteredSubjects.reduce(
    (total, subject) => total + subject.attended,
    0
  );

  const totalClasses = filteredSubjects.reduce(
    (total, subject) => total + subject.total,
    0
  );

  const missedClasses = totalClasses - totalAttended;

  const overallPercentage = totalClasses
    ? Math.round((totalAttended / totalClasses) * 100)
    : 0;

  return (
    <Layout role="student">
      <div className="students-page">

        {/* HEADER */}
        <div className="page-header">
          <div>
            <h1>My Attendance</h1>
            <p>View your attendance for all subjects.</p>
          </div>
        </div>

        {/* COURSE FILTER */}
        <div className="filters">
          <select
            value={selectedCourse}
            onChange={(event) =>
              setSelectedCourse(event.target.value)
            }
            disabled={loading || courseOptions.length === 0}
          >
            <option value="All">All Courses</option>

            {courseOptions.map((course) => (
              <option key={course} value={course}>
                {course}
              </option>
            ))}
          </select>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="no-results" role="alert">
            {error}
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{ marginLeft: "12px" }}
            >
              Retry
            </button>
          </div>
        )}

        {/* SUMMARY CARDS */}
        <div className="dashboard-cards">

          <div className="card">
            <ClipboardCheck size={25} />
            <div>
              <h3>Total Classes</h3>
              <h2>{loading ? "..." : totalClasses}</h2>
            </div>
          </div>

          <div className="card">
            <CheckCircle size={25} />
            <div>
              <h3>Classes Attended</h3>
              <h2>{loading ? "..." : totalAttended}</h2>
            </div>
          </div>

          <div className="card">
            <XCircle size={25} />
            <div>
              <h3>Classes Missed</h3>
              <h2>{loading ? "..." : missedClasses}</h2>
            </div>
          </div>

          <div className="card">
            <ClipboardCheck size={25} />
            <div>
              <h3>Overall Attendance</h3>
              <h2>
                {loading ? "..." : `${overallPercentage}%`}
              </h2>
            </div>
          </div>

        </div>

        {/* SUBJECT TABLE */}
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Subject</th>
                <th>Attended</th>
                <th>Total Classes</th>
                <th>Missed</th>
                <th>Percentage</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {!loading &&
                !error &&
                filteredSubjects.map((subject) => {
                  const percentage = subject.total
                    ? Math.round(
                        (subject.attended / subject.total) * 100
                      )
                    : 0;

                  const missed =
                    subject.total - subject.attended;

                  return (
                    <tr key={subject.subject}>
                      <td>
                        <strong>{subject.subject}</strong>
                      </td>

                      <td>{subject.attended}</td>

                      <td>{subject.total}</td>

                      <td>{missed}</td>

                      <td>
                        <strong>{percentage}%</strong>
                      </td>

                      <td>
                        <span
                          className={
                            percentage >= 75
                              ? "status active-status"
                              : "status inactive-status"
                          }
                        >
                          {percentage >= 75 ? "Good" : "Low"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>

          {loading && (
            <div className="no-results">
              Loading attendance...
            </div>
          )}

          {!loading &&
            !error &&
            filteredSubjects.length === 0 && (
              <div className="no-results">
                No attendance records found.
              </div>
            )}
        </div>

        {/* ATTENDANCE REMINDER */}
        <div
          style={{
            marginTop: "20px",
            background: "#fff7ed",
            border: "1px solid #fed7aa",
            borderRadius: "12px",
            padding: "16px",
          }}
        >
          <strong>Attendance Reminder</strong>

          <p
            style={{
              margin: "6px 0 0",
              color: "#666",
            }}
          >
            Maintain at least 75% attendance to avoid
            attendance shortage.
          </p>
        </div>

      </div>
    </Layout>
  );
}

export default StudentAttendance;
