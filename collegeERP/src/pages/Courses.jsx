import { useState } from "react";
import Layout from "../components/Layout";
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2
} from "lucide-react";

function Courses() {

  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All");
  const [semester, setSemester] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [viewCourse, setViewCourse] = useState(null);

  const [newCourse, setNewCourse] = useState({
    id: "",
    name: "",
    department: "Computer Science",
    semester: "1st",
    teacher: "",
    credits: 4,
    status: "Active"
  });

  const [courses, setCourses] = useState([
    {
      id: "CRS001",
      name: "Data Structures",
      department: "Computer Science",
      semester: "3rd",
      teacher: "Dr. Rajesh Kumar",
      credits: 4,
      status: "Active"
    },
    {
      id: "CRS002",
      name: "Database Management System",
      department: "Computer Science",
      semester: "5th",
      teacher: "Sandeep Singh",
      credits: 4,
      status: "Active"
    },
    {
      id: "CRS003",
      name: "Web Technologies",
      department: "Information Technology",
      semester: "5th",
      teacher: "Dr. Neha Sharma",
      credits: 3,
      status: "Active"
    },
    {
      id: "CRS004",
      name: "Thermodynamics",
      department: "Mechanical",
      semester: "3rd",
      teacher: "Amit Verma",
      credits: 4,
      status: "Active"
    },
    {
      id: "CRS005",
      name: "Digital Electronics",
      department: "Electronics",
      semester: "5th",
      teacher: "Dr. Priya Mehta",
      credits: 3,
      status: "Active"
    }
  ]);

  const filteredCourses = courses.filter((course) => {

    const matchesSearch =
      course.name.toLowerCase().includes(search.toLowerCase()) ||
      course.id.toLowerCase().includes(search.toLowerCase());

    const matchesDepartment =
      department === "All" ||
      course.department === department;

    const matchesSemester =
      semester === "All" ||
      course.semester === semester;

    return (
      matchesSearch &&
      matchesDepartment &&
      matchesSemester
    );
  });


  // ADD COURSE

  const handleAddCourse = () => {

    if (
      !newCourse.id ||
      !newCourse.name ||
      !newCourse.teacher
    ) {
      alert("Please fill all required fields");
      return;
    }

    setCourses([
      ...courses,
      {
        ...newCourse,
        credits: Number(newCourse.credits)
      }
    ]);

    setNewCourse({
      id: "",
      name: "",
      department: "Computer Science",
      semester: "1st",
      teacher: "",
      credits: 4,
      status: "Active"
    });

    setShowForm(false);
  };


  // DELETE COURSE

  const handleDelete = (id) => {

    setCourses(
      courses.filter((course) => course.id !== id)
    );
  };


  // EDIT COURSE

  const handleEdit = (course) => {

    setEditingCourse(course);

    setNewCourse({
      id: course.id,
      name: course.name,
      department: course.department,
      semester: course.semester,
      teacher: course.teacher,
      credits: course.credits,
      status: course.status
    });

    setShowForm(true);
  };


  // UPDATE COURSE

  const handleUpdateCourse = () => {

    if (
      !newCourse.id ||
      !newCourse.name ||
      !newCourse.teacher
    ) {
      alert("Please fill all required fields");
      return;
    }

    setCourses(
      courses.map((course) =>
        course.id === editingCourse.id
          ? {
              ...newCourse,
              credits: Number(newCourse.credits)
            }
          : course
      )
    );

    setEditingCourse(null);

    setNewCourse({
      id: "",
      name: "",
      department: "Computer Science",
      semester: "1st",
      teacher: "",
      credits: 4,
      status: "Active"
    });

    setShowForm(false);
  };


  // OPEN ADD FORM

  const openAddForm = () => {

    setEditingCourse(null);

    setNewCourse({
      id: "",
      name: "",
      department: "Computer Science",
      semester: "1st",
      teacher: "",
      credits: 4,
      status: "Active"
    });

    setShowForm(true);
  };


  // CLOSE FORM

  const closeForm = () => {

    setShowForm(false);
    setEditingCourse(null);

    setNewCourse({
      id: "",
      name: "",
      department: "Computer Science",
      semester: "1st",
      teacher: "",
      credits: 4,
      status: "Active"
    });
  };


  // VIEW COURSE

  const handleView = (course) => {
    setViewCourse(course);
  };


  return (
    <Layout role="admin">

      <div className="students-page">

        {/* HEADER */}

        <div className="page-header">

          <div>
            <h1>Courses</h1>

            <p>
              Manage courses and subjects offered by the college.
            </p>
          </div>

          <button
            className="add-btn"
            onClick={openAddForm}
          >
            <Plus size={18} />
            Add Course
          </button>

        </div>


        {/* ADD / EDIT FORM */}

        {showForm && (

          <div className="add-student-form">

            <h2>
              {editingCourse
                ? "Edit Course"
                : "Add New Course"}
            </h2>


            <input
              type="text"
              placeholder="Course ID"
              value={newCourse.id}
              onChange={(e) =>
                setNewCourse({
                  ...newCourse,
                  id: e.target.value
                })
              }
            />


            <input
              type="text"
              placeholder="Course Name"
              value={newCourse.name}
              onChange={(e) =>
                setNewCourse({
                  ...newCourse,
                  name: e.target.value
                })
              }
            />


            <select
              value={newCourse.department}
              onChange={(e) =>
                setNewCourse({
                  ...newCourse,
                  department: e.target.value
                })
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
                setNewCourse({
                  ...newCourse,
                  semester: e.target.value
                })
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
                setNewCourse({
                  ...newCourse,
                  teacher: e.target.value
                })
              }
            />


            <input
              type="number"
              placeholder="Credits"
              min="1"
              max="8"
              value={newCourse.credits}
              onChange={(e) =>
                setNewCourse({
                  ...newCourse,
                  credits: e.target.value
                })
              }
            />


            <select
              value={newCourse.status}
              onChange={(e) =>
                setNewCourse({
                  ...newCourse,
                  status: e.target.value
                })
              }
            >
              <option>Active</option>
              <option>Inactive</option>
            </select>


            <div className="form-buttons">

              <button onClick={closeForm}>
                Cancel
              </button>

              <button
                className="add-btn"
                onClick={
                  editingCourse
                    ? handleUpdateCourse
                    : handleAddCourse
                }
              >
                {editingCourse
                  ? "Save Changes"
                  : "Add Course"}
              </button>

            </div>

          </div>
        )}


        {/* VIEW COURSE POPUP */}

        {viewCourse && (

          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: "rgba(0, 0, 0, 0.55)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 9999
            }}
          >

            <div
              style={{
                width: "440px",
                background: "white",
                borderRadius: "12px",
                padding: "25px",
                boxShadow: "0 10px 30px rgba(0,0,0,0.25)"
              }}
            >

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "20px"
                }}
              >

                <h2 style={{ margin: 0 }}>
                  Course Details
                </h2>

                <button
                  onClick={() => setViewCourse(null)}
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
                  margin: "0 auto 15px"
                }}
              >
                {viewCourse.id.slice(-3)}
              </div>


              <h3
                style={{
                  textAlign: "center",
                  marginBottom: "5px"
                }}
              >
                {viewCourse.name}
              </h3>


              <p
                style={{
                  textAlign: "center",
                  marginTop: 0,
                  color: "#666"
                }}
              >
                {viewCourse.id}
              </p>


              <div
                style={{
                  marginTop: "20px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px"
                }}
              >

                <div>
                  <strong>Department:</strong>{" "}
                  {viewCourse.department}
                </div>

                <div>
                  <strong>Semester:</strong>{" "}
                  {viewCourse.semester}
                </div>

                <div>
                  <strong>Teacher:</strong>{" "}
                  {viewCourse.teacher}
                </div>

                <div>
                  <strong>Credits:</strong>{" "}
                  {viewCourse.credits}
                </div>

                <div>
                  <strong>Status:</strong>{" "}
                  {viewCourse.status}
                </div>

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
                  color: "white"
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
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />

          </div>


          <select
            value={department}
            onChange={(e) =>
              setDepartment(e.target.value)
            }
          >
            <option>All</option>
            <option>Computer Science</option>
            <option>Information Technology</option>
            <option>Mechanical</option>
            <option>Electronics</option>
          </select>


          <select
            value={semester}
            onChange={(e) =>
              setSemester(e.target.value)
            }
          >
            <option>All</option>
            <option>1st</option>
            <option>3rd</option>
            <option>5th</option>
            <option>7th</option>
          </select>

        </div>


        {/* TABLE */}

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

              {filteredCourses.map((course) => (

                <tr key={course.id}>

                  <td>
                    <strong>
                      {course.id}
                    </strong>
                  </td>


                  <td>
                    <strong>
                      {course.name}
                    </strong>
                  </td>


                  <td>
                    {course.department}
                  </td>


                  <td>
                    {course.semester}
                  </td>


                  <td>
                    {course.teacher}
                  </td>


                  <td>
                    {course.credits}
                  </td>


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
                        onClick={() =>
                          handleView(course)
                        }
                      >
                        <Eye size={16} />
                      </button>


                      <button
                        title="Edit"
                        onClick={() =>
                          handleEdit(course)
                        }
                      >
                        <Pencil size={16} />
                      </button>


                      <button
                        title="Delete"
                        onClick={() =>
                          handleDelete(course.id)
                        }
                      >
                        <Trash2 size={16} />
                      </button>

                    </div>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>


          {filteredCourses.length === 0 && (

            <div className="no-results">
              No courses found.
            </div>

          )}

        </div>


        {/* FOOTER */}

        <div className="table-footer">

          <span>
            Showing {filteredCourses.length} of{" "}
            {courses.length} courses
          </span>

        </div>

      </div>

    </Layout>
  );
}

export default Courses;