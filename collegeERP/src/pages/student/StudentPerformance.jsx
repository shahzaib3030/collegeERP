
import { useEffect, useMemo, useState } from "react";
import Layout from "../../components/Layout";
import {
  Award,
  TrendingUp,
  BookOpen,
  BarChart3,
} from "lucide-react";

const API_URL = `${import.meta.env.VITE_API_URL}/performance`;

const getAuthHeaders = () => ({
  Authorization: `Bearer ${sessionStorage.getItem("token") || ""}`,
});

function getPerformanceStatus(percentage) {
  if (percentage >= 85) return "Excellent";
  if (percentage >= 75) return "Good";
  if (percentage >= 60) return "Average";
  return "Needs Improvement";
}

function StudentPerformance() {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadPerformance() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(API_URL, {
          headers: getAuthHeaders(),
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            data.message || "Could not load performance records."
          );
        }

        const records = Array.isArray(data)
          ? data
          : data.performance || [];

        if (!cancelled) {
          setSubjects(records);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Failed to load performance.");
          setSubjects([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadPerformance();

    return () => {
      cancelled = true;
    };
  }, []);

  const totalMarks = subjects.reduce(
    (total, subject) => total + Number(subject.marks || 0),
    0
  );

  const totalPossibleMarks = subjects.reduce(
    (total, subject) => total + Number(subject.totalMarks || 0),
    0
  );

  const overallPercentage = totalPossibleMarks
    ? Math.round((totalMarks / totalPossibleMarks) * 100)
    : null;

  const performanceStatus =
    overallPercentage === null
      ? "Not Available"
      : getPerformanceStatus(overallPercentage);

  return (
    <Layout role="student">
      <div className="students-page">

        {/* HEADER */}
        <div className="page-header">
          <div>
            <h1>My Performance</h1>
            <p>
              View your academic performance and marks.
            </p>
          </div>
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
            <Award size={25} />
            <div>
              <h3>Average Percentage</h3>
              <h2>
                {loading
                  ? "..."
                  : overallPercentage === null
                    ? "—"
                    : `${overallPercentage}%`}
              </h2>
            </div>
          </div>

          <div className="card">
            <TrendingUp size={25} />
            <div>
              <h3>Marks Obtained</h3>
              <h2>{loading ? "..." : totalMarks}</h2>
            </div>
          </div>

          <div className="card">
            <BookOpen size={25} />
            <div>
              <h3>Performance Records</h3>
              <h2>{loading ? "..." : subjects.length}</h2>
            </div>
          </div>

          <div className="card">
            <BarChart3 size={25} />
            <div>
              <h3>Performance</h3>
              <h2 style={{ fontSize: "19px" }}>
                {loading ? "..." : performanceStatus}
              </h2>
            </div>
          </div>

        </div>

        {/* PERFORMANCE TABLE */}
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Subject</th>
                <th>Semester</th>
                <th>Marks</th>
                <th>Percentage</th>
                <th>Performance</th>
              </tr>
            </thead>

            <tbody>
              {!loading &&
                !error &&
                subjects.map((subject, index) => {
                  const marks = Number(subject.marks || 0);
                  const possibleMarks = Number(
                    subject.totalMarks || 0
                  );

                  const percentage = possibleMarks > 0
                    ? Math.round((marks / possibleMarks) * 100)
                    : 0;

                  return (
                    <tr key={subject._id || index}>
                      <td>
                        <strong>{subject.course || "—"}</strong>
                      </td>

                      <td>{subject.semester || "—"}</td>

                      <td>
                        {marks} / {possibleMarks}
                      </td>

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
                          {getPerformanceStatus(percentage)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>

          {loading && (
            <div className="no-results">
              Loading performance records...
            </div>
          )}

          {!loading && !error && subjects.length === 0 && (
            <div className="no-results">
              No performance records have been added yet.
            </div>
          )}
        </div>

        {/* PERFORMANCE MESSAGE */}
        {!loading && !error && subjects.length > 0 && (
          <div
            style={{
              marginTop: "20px",
              padding: "18px",
              borderRadius: "12px",
              background: "#eef2ff",
              border: "1px solid #c7d2fe",
            }}
          >
            <h3 style={{ marginTop: 0 }}>
              Academic Performance
            </h3>

            <p style={{ marginBottom: 0, color: "#555" }}>
              Your current overall percentage is{" "}
              <strong>{overallPercentage}%</strong>.
              Keep working consistently to improve
              your academic results.
            </p>
          </div>
        )}

      </div>
    </Layout>
  );
}

export default StudentPerformance;
