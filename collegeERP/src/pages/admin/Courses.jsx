
import { useState, useEffect, useCallback } from "react";
import Layout from "../../components/Layout";
import { Search, Plus, Eye, Pencil, Trash2 } from "lucide-react";

const API_URL = `${import.meta.env.VITE_API_URL}/courses`;

const emptyCourse = {
  id: "",
  name: "",
  department: "Computer Science",
  semester: "1st",
  teacher: "",
  credits: 4,
  status: "Active",
};

const getHeaders = (json = false) => ({
  ...(json ? { "Content-Type": "application/json" } : {}),
  Authorization: `Bearer ${sessionStorage.getItem("token")}`,
});

const normalizeCourse = (course) => ({
  ...course,
  id: String(course.courseId ?? course.id ?? course._id ?? ""),
  name: course.name ?? "",
  department: course.department ?? "Computer Science",
  semester: course.semester ?? "1st",
  teacher: course.teacher ?? "",
  credits: Number(course.credits ?? 4),
  status: course.status ?? "Active",
});

function Courses() {
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All");
  const [semester, setSemester] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [viewCourse, setViewCourse] = useState(null);
  const [newCourse, setNewCourse] = useState({ ...emptyCourse });
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");

  // LOAD COURSES
  const fetchCourses = useCallback(async () => {
    try {
      setLoading(true);
      setApiError("");

      const response = await fetch(API_URL, {
        headers: getHeaders(),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load courses");
      }

      const courseList = Array.isArray(data)
        ? data
        : Array.isArray(data.courses)
          ? data.courses
          : [];

      setCourses(courseList.map(normalizeCourse));
    } catch (error) {
      console.error("Error loading courses:", error);
      setApiError(error.message || "Could not connect to the courses API");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  // RESET FORM
  const resetForm = () => {
    setNewCourse({ ...emptyCourse });
    setEditingCourse(null);
    setShowForm(false);
  };

  // OPEN ADD FORM
  const openAddForm = () => {
    setEditingCourse(null);
    setNewCourse({ ...emptyCourse });
    setShowForm(true);
  };

  // ADD COURSE
 
  // ADD COURSE
  const handleAddCourse = async () => {
    const courseId = newCourse.id.trim();
    const courseName = newCourse.name.trim();
    const teacherName = newCourse.teacher.trim();

    if (!courseId || !courseName || !teacherName) {
      alert("Please fill all required fields");
      return;
    }

    // Check existing course IDs before sending the request
    const duplicateCourse = courses.some(
      (course) => course.id.trim().toLowerCase() === courseId.toLowerCase()
    );

    if (duplicateCourse) {
      alert(`Course ID "${courseId}" already exists. Please use a different ID.`);
      return;
    }

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: getHeaders(true),
        body: JSON.stringify({
          ...newCourse,
          id: courseId,
          name: courseName,
          teacher: teacherName,
          credits: Number(newCourse.credits),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const errorMessage = data.error || data.message || "";

        if (
          response.status === 400 &&
          /duplicate key|E11000|courseId/i.test(errorMessage)
        ) {
          throw new Error(
            `Course ID "${courseId}" already exists. Please use a different ID.`
          );
        }

        throw new Error(data.message || "Failed to add course");
      }

      await fetchCourses();
      resetForm();
      alert("Course added successfully!");
    } catch (error) {
      console.error("Error adding course:", error);
      alert(error.message || "Could not add course");
    }
  };

  // DELETE COURSE
  const handleDelete = async (course) => {
    if (!window.confirm(`Are you sure you want to delete course ${course.id}?`)) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/${encodeURIComponent(course.id)}`,
        {
          method: "DELETE",
          headers: getHeaders(),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || "Failed to delete course");
      }

      setCourses((previous) =>
        previous.filter((item) => item.id !== course.id)
      );

      if (viewCourse?.id === course.id) {
        setViewCourse(null);
      }

      alert("Course deleted successfully!");
    } catch (error) {
      console.error("Error deleting course:", error);
      alert(error.message || "Could not delete course");
    }
  };

  // OPEN EDIT FORM
  const handleEdit = (course) => {
    setEditingCourse(course);
    setNewCourse({
      id: course.id,
      name: course.name,
      department: course.department,
      semester: course.semester,
      teacher: course.teacher,
      credits: course.credits,
      status: course.status,
    });
    setShowForm(true);
  };

  // UPDATE COURSE
  const handleUpdateCourse = async () => {
    if (
      !newCourse.id.trim() ||
      !newCourse.name.trim() ||
      !newCourse.teacher.trim()
    ) {
      alert("Please fill all required fields");
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/${encodeURIComponent(editingCourse.id)}`,
        {
          method: "PUT",
          headers: getHeaders(true),
          body: JSON.stringify({
            ...newCourse,
            id: newCourse.id.trim(),
            name: newCourse.name.trim(),
            teacher: newCourse.teacher.trim(),
            credits: Number(newCourse.credits),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || "Failed to update course");
      }

      await fetchCourses();
      resetForm();
      alert("Course updated successfully!");
    } catch (error) {
      console.error("Error updating course:", error);
      alert(error.message || "Could not update course");
    }
  };

  // SEARCH AND FILTER
  const filteredCourses = courses.filter((course) => {
    const query = search.toLowerCase();

    const matchesSearch =
      course.name.toLowerCase().includes(query) ||
      course.id.toLowerCase().includes(query);

    const matchesDepartment =
      department === "All" || course.department === department;

    const matchesSemester =
      semester === "All" || course.semester === semester;

    return matchesSearch && matchesDepartment && matchesSemester;
  });

  return (
    <Layout role="admin">
      <div className="students-page">
        {/* HEADER */}
        <div className="page-header">
          <div>
            <h1>Courses</h1>
            <p>Manage courses and subjects offered by the college.</p>
          </div>

          <button className="add-btn" onClick={openAddForm}>
            <Plus size={18} />
            Add Course
          </button>
        </div>

        {/* ERROR MESSAGE */}
        {apiError && (
          <div className="no-results">
            {apiError}
            <button onClick={fetchCourses}>Retry</button>
          </div>
        )}

        {/* ADD / EDIT FORM */}
        {showForm && (
          <div className="add-student-form">
            <h2>{editingCourse ? "Edit Course" : "Add New Course"}</h2>

            <input
              type="text"
              placeholder="Course ID"
              value={newCourse.id}
              disabled={Boolean(editingCourse)}
              onChange={(e) =>
                setNewCourse({ ...newCourse, id: e.target.value })
              }
            />

            <input
              type="text"
              placeholder="Course Name"
              value={newCourse.name}
              onChange={(e) =>
                setNewCourse({ ...newCourse, name: e.target.value })
              }
            />

            <select
              value={newCourse.department}
              onChange={(e) =>
                setNewCourse({ ...newCourse, department: e.target.value })
              }
            >
              <option>Computer Science</option>
              <option>Information Technology</option>
              <option>Mechanical</option>
              <option>Electronics</option>
            </select>

            <select
              value={newCourse.semester}
              onChange={(e) =>
                setNewCourse({ ...newCourse, semester: e.target.value })
              }
            >
              <option>1st</option>
              <option>3rd</option>
              <option>5th</option>
              <option>7th</option>
            </select>

            <input
              type="text"
              placeholder="Teacher Name"
              value={newCourse.teacher}
              onChange={(e) =>
                setNewCourse({ ...newCourse, teacher: e.target.value })
              }
            />

            <input
              type="number"
              placeholder="Credits"
              min="1"
              max="8"
              value={newCourse.credits}
              onChange={(e) =>
                setNewCourse({ ...newCourse, credits: e.target.value })
              }
            />

            <select
              value={newCourse.status}
              onChange={(e) =>
                setNewCourse({ ...newCourse, status: e.target.value })
              }
            >
              <option>Active</option>
              <option>Inactive</option>
            </select>

            <div className="form-buttons">
              <button onClick={resetForm}>Cancel</button>
              <button
                className="add-btn"
                onClick={
                  editingCourse ? handleUpdateCourse : handleAddCourse
                }
              >
                {editingCourse ? "Save Changes" : "Add Course"}
              </button>
            </div>
          </div>
        )}

        {/* VIEW COURSE POPUP */}
        {viewCourse && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0, 0, 0, 0.55)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 9999,
            }}
          >
            <div
              style={{
                width: "440px",
                maxWidth: "90%",
                background: "white",
                borderRadius: "12px",
                padding: "25px",
                boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "20px",
                }}
              >
                <h2 style={{ margin: 0 }}>Course Details</h2>
                <button
                  onClick={() => setViewCourse(null)}
                  style={{
                    border: "none",
                    background: "transparent",
                    fontSize: "28px",
                    cursor: "pointer",
                  }}
                >
                  ×
                </button>
              </div>

              <div
                style={{
                  width: "70px",
                  height: "70px",
                  borderRadius: "50%",
                  background: "#e8eefc",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "22px",
                  fontWeight: "bold",
                  margin: "0 auto 15px",
                }}
              >
                {viewCourse.id.slice(-3)}
              </div>

              <h3 style={{ textAlign: "center", marginBottom: "5px" }}>
                {viewCourse.name}
              </h3>

              <p style={{ textAlign: "center", marginTop: 0, color: "#666" }}>
                {viewCourse.id}
              </p>

              <div
                style={{
                  marginTop: "20px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
              >
                <div><strong>Department:</strong> {viewCourse.department}</div>
                <div><strong>Semester:</strong> {viewCourse.semester}</div>
                <div><strong>Teacher:</strong> {viewCourse.teacher}</div>
                <div><strong>Credits:</strong> {viewCourse.credits}</div>
                <div><strong>Status:</strong> {viewCourse.status}</div>
              </div>

              <button
                onClick={() => setViewCourse(null)}
                style={{
                  width: "100%",
                  marginTop: "25px",
                  padding: "10px",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                  background: "#333",
                  color: "white",
                }}
              >
                Close
              </button>
            </div>
          </div>
        )}

        {/* FILTERS */}
        <div className="filters">
          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search by course name or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
          >
            <option>All</option>
            <option>Computer Science</option>
            <option>Information Technology</option>
            <option>Mechanical</option>
            <option>Electronics</option>
          </select>

          <select
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
          >
            <option>All</option>
            <option>1st</option>
            <option>3rd</option>
            <option>5th</option>
            <option>7th</option>
          </select>
        </div>

        {/* COURSES TABLE */}
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Course ID</th>
                <th>Course</th>
                <th>Department</th>
                <th>Semester</th>
                <th>Teacher</th>
                <th>Credits</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {!loading &&
                filteredCourses.map((course) => (
                  <tr key={course.id}>
                    <td><strong>{course.id}</strong></td>
                    <td><strong>{course.name}</strong></td>
                    <td>{course.department}</td>
                    <td>{course.semester}</td>
                    <td>{course.teacher}</td>
                    <td>{course.credits}</td>
                    <td>
                      <span
                        className={
                          course.status === "Active"
                            ? "status active-status"
                            : "status inactive-status"
                        }
                      >
                        {course.status}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          title="View"
                          onClick={() => setViewCourse(course)}
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          title="Edit"
                          onClick={() => handleEdit(course)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          title="Delete"
                          onClick={() => handleDelete(course)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>

          {loading && <div className="no-results">Loading courses...</div>}

          {!loading && !apiError && filteredCourses.length === 0 && (
            <div className="no-results">No courses found.</div>
          )}
        </div>

        {/* FOOTER */}
        <div className="table-footer">
          <span>
            Showing {filteredCourses.length} of {courses.length} courses
          </span>
        </div>
      </div>
    </Layout>
  );
}

export default Courses;
