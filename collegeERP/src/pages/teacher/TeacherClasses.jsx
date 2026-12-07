
import { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import {
  BookOpen,
  Users,
  Clock,
  Eye
} from "lucide-react";

const API = `${import.meta.env.VITE_API_URL}`;

function TeacherClasses() {
  const [selectedClass, setSelectedClass] = useState(null);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadClasses = async () => {
      const token = sessionStorage.getItem("token");

      try {
        setLoading(true);
        setError("");

        const headers = {
          Authorization: `Bearer ${token || ""}`
        };

        const [courseResponse, studentResponse] = await Promise.all([
          fetch(`${API}/courses`, { headers }),
          fetch(`${API}/students`, { headers })
        ]);

        if (!courseResponse.ok) {
          throw new Error("Failed to load your assigned courses.");
        }

        const courseData = await courseResponse.json();

        setClasses(
          (Array.isArray(courseData) ? courseData : []).map((course) => ({
            id: course.courseId,
            course: course.name,
            code: course.courseId,
            department: course.department,
            semester: course.semester,
            credits: course.credits,
            status: course.status
          }))
        );

        if (studentResponse.ok) {
          const studentData = await studentResponse.json();
          setStudents(Array.isArray(studentData) ? studentData : []);
        }
      } catch (err) {
        console.error("Error loading teacher classes:", err);
        setError(err.message || "Unable to load classes.");
      } finally {
        setLoading(false);
      }
    };

    loadClasses();
  }, []);

  const normalizeDepartment = (value) => {
    const department = String(value || "").trim().toLowerCase();

    const aliases = {
      "computer science": "cse",
      "computer science and engineering": "cse",
      "information technology": "it",
      "electronics and communication": "ece",
      "electronics and communication engineering": "ece"
    };

    return aliases[department] || department;
  };

  const getStudentCount = (course) => {
    return students.filter((student) => {
      const sameDepartment =
        normalizeDepartment(student.department) ===
        normalizeDepartment(course.department);

      const sameSemester =
        Number.parseInt(student.semester, 10) ===
        Number.parseInt(course.semester, 10);

      return sameDepartment && sameSemester;
    }).length;
  };

  const handleView = (item) => {
    setSelectedClass(item);
  };

  const totalStudents = classes.reduce(
    (total, item) => total + getStudentCount(item),
    0
  );

  return (
    <Layout role="teacher">
      <div className="students-page">
        <div className="page-header">
          <div>
            <h1>My Classes</h1>
            <p>View and manage the classes assigned to you.</p>
          </div>
        </div>

        <div className="dashboard-cards">
          <div className="card">
            <BookOpen size={25} />
            <div>
              <h3>Total Classes</h3>
              <h2>{loading ? "..." : classes.length}</h2>
            </div>
          </div>

          <div className="card">
            <Users size={25} />
            <div>
              <h3>Total Students</h3>
              <h2>{loading ? "..." : totalStudents}</h2>
            </div>
          </div>

          <div className="card">
            <Clock size={25} />
            <div>
              <h3>Active Courses</h3>
              <h2>
                {loading
                  ? "..."
                  : classes.filter(
                      (item) => item.status === "Active"
                    ).length}
              </h2>
            </div>
          </div>
        </div>

        {loading && (
          <p style={{ marginTop: "25px" }}>
            Loading your assigned classes...
          </p>
        )}

        {!loading && error && (
          <p style={{ marginTop: "25px", color: "#dc2626" }}>
            {error}
          </p>
        )}

        {!loading && !error && classes.length === 0 && (
          <p style={{ marginTop: "25px" }}>
            No courses are assigned to your account yet.
          </p>
        )}

        {!loading && !error && classes.length > 0 && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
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
                    <h2 style={{ margin: "0 0 6px" }}>
                      {item.course}
                    </h2>
                    <p style={{ margin: 0, color: "#666" }}>
                      {item.code}
                    </p>
                  </div>

                  <span
                    className={
                      item.status === "Active"
                        ? "status active-status"
                        : "status"
                    }
                  >
                    {item.status || "Active"}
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
                      {getStudentCount(item)}
                    </p>
                  </div>

                  <div>
                    <strong>Credits</strong>
                    <p style={{ margin: "5px 0 0", color: "#666" }}>
                      {item.credits ?? "—"}
                    </p>
                  </div>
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
        )}

        {selectedClass && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.55)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 9999,
              padding: "15px"
            }}
          >
            <div
              style={{
                width: "430px",
                maxWidth: "100%",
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
                <h2 style={{ margin: 0 }}>Class Details</h2>

                <button
                  onClick={() => setSelectedClass(null)}
                  aria-label="Close class details"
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
                  {getStudentCount(selectedClass)}
                </div>

                <div>
                  <strong>Credits:</strong>{" "}
                  {selectedClass.credits ?? "—"}
                </div>

                <div>
                  <strong>Status:</strong>{" "}
                  {selectedClass.status || "Active"}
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
