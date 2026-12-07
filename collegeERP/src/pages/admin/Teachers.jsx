import { useEffect, useState } from "react";

import Layout from "../../components/Layout";

import {

  Search,

  Plus,

  Eye,

  Pencil,

  Trash2

} from "lucide-react";

function Teachers() {

  const [search, setSearch] = useState("");

  const [department, setDepartment] = useState("All");

  const [showForm, setShowForm] = useState(false);

  const [editingTeacher, setEditingTeacher] = useState(null);

  const [viewTeacher, setViewTeacher] = useState(null);

  const [newTeacher, setNewTeacher] = useState({

    id: "",

    name: "",

    email: "",

    department: "Computer Science",

    subject: "",

    designation: "Assistant Professor",

    status: "Active"

  });

  const [teachers, setTeachers] = useState([]);

  const [loading, setLoading] = useState(true);

  const [apiError, setApiError] = useState("");

  const API_URL = `${import.meta.env.VITE_API_URL}/teachers`;

  const normalizeTeacher = (teacher) => ({

    ...teacher,

    id: teacher.teacherId || teacher.id,

    department: ({

      CSE: "Computer Science",

      IT: "Information Technology",

      ME: "Mechanical",

      ECE: "Electronics",

    })[teacher.department] || teacher.department,

    designation: teacher.designation || "Assistant Professor",

  });

  useEffect(() => {

    const fetchTeachers = async () => {

      try {

        setLoading(true);

        setApiError("");

        const token = sessionStorage.getItem("token");

const response = await fetch(API_URL, {
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

        if (!response.ok) throw new Error("Failed to load teachers");

        const data = await response.json();

        setTeachers(data.map(normalizeTeacher));

      } catch (error) {

        setApiError(error.message || "Could not connect to the teachers API");

      } finally {

        setLoading(false);

      }

    };

    fetchTeachers();

  }, []);

  // FILTER TEACHERS

  const filteredTeachers = teachers.filter((teacher) => {

    const matchesSearch =

      teacher.name.toLowerCase().includes(search.toLowerCase()) ||

      teacher.id.toLowerCase().includes(search.toLowerCase());

    const matchesDepartment =

      department === "All" ||

      teacher.department === department;

    return matchesSearch && matchesDepartment;

  });

  // ADD TEACHER

 
const handleAddTeacher = async () => {
  const teacherId = newTeacher.id.trim();
  const teacherName = newTeacher.name.trim();
  const teacherEmail = newTeacher.email.trim();

  if (!teacherId || !teacherName || !teacherEmail) {
    alert("Please fill all required fields");
    return;
  }

  // Check whether this Teacher ID already exists
  const duplicateTeacher = teachers.some(
    (teacher) =>
      String(teacher.id).trim().toLowerCase() === teacherId.toLowerCase()
  );

  if (duplicateTeacher) {
    alert(
      `Teacher ID "${teacherId}" already exists. Please use a different ID.`
    );
    return;
  }

  try {
    setApiError("");

    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
      },
      body: JSON.stringify({
        teacherId,
        name: teacherName,
        email: teacherEmail,
        department: newTeacher.department,
        subject: newTeacher.subject.trim(),
        designation: newTeacher.designation,
        status: newTeacher.status,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      const errorMessage = data.error || data.message || "";

      if (
        response.status === 400 &&
        /duplicate key|E11000|teacherId/i.test(errorMessage)
      ) {
        throw new Error(
          `Teacher ID "${teacherId}" already exists. Please use a different ID.`
        );
      }

      throw new Error(data.message || "Could not add teacher");
    }

    setTeachers((current) => [...current, normalizeTeacher(data)]);
    closeForm();
    alert("Teacher added successfully!");
  } catch (error) {
    setApiError(error.message || "Could not add teacher");
    alert(error.message || "Could not add teacher");
  }
};
// DELETE TEACHER
  
const handleDelete = async (id) => {
  if (!window.confirm(`Delete teacher ${id}?`)) return;

  try {
    setApiError("");

    const response = await fetch(`${API_URL}/${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
      },
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Could not delete teacher");

    setTeachers((current) => current.filter((teacher) => teacher.id !== id));
    if (viewTeacher?.id === id) setViewTeacher(null);
  } catch (error) {
    setApiError(error.message || "Could not delete teacher");
    alert(error.message || "Could not delete teacher");
  }
};

  // EDIT TEACHER

  const handleEdit = (teacher) => {

    setEditingTeacher(teacher);

    setNewTeacher({

      id: teacher.id,

      name: teacher.name,

      email: teacher.email,

      department: teacher.department,

      subject: teacher.subject || "",

      designation: teacher.designation,

      status: teacher.status

    });

    setShowForm(true);

  };

  // UPDATE TEACHER

const handleUpdateTeacher = async () => {
  if (!newTeacher.id.trim() || !newTeacher.name.trim() || !newTeacher.email.trim()) {
    alert("Please fill all required fields");
    return;
  }

  try {
    setApiError("");

    const response = await fetch(`${API_URL}/${encodeURIComponent(editingTeacher.id)}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
      },
      body: JSON.stringify({
        teacherId: newTeacher.id.trim(),
        name: newTeacher.name.trim(),
        email: newTeacher.email.trim(),
        department: newTeacher.department,
        subject: newTeacher.subject.trim(),
        designation: newTeacher.designation,
        status: newTeacher.status,
      }),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Could not update teacher");

    setTeachers((current) =>
      current.map((teacher) =>
        teacher.id === editingTeacher.id ? normalizeTeacher(data) : teacher
      )
    );

    closeForm();
  } catch (error) {
    setApiError(error.message || "Could not update teacher");
    alert(error.message || "Could not update teacher");
  }
};

  // OPEN ADD FORM

  const openAddForm = () => {

    setEditingTeacher(null);

    setNewTeacher({

      id: "",

      name: "",

      email: "",

      department: "Computer Science",

      subject: "",

      designation: "Assistant Professor",

      status: "Active"

    });

    setShowForm(true);

  };

  // CLOSE FORM

  const closeForm = () => {

    setShowForm(false);

    setEditingTeacher(null);

    setNewTeacher({

      id: "",

      name: "",

      email: "",

      department: "Computer Science",

      subject: "",

      designation: "Assistant Professor",

      status: "Active"

    });

  };

  // VIEW TEACHER

  const handleView = (teacher) => {

    setViewTeacher(teacher);

  };

  return (

    <Layout role="admin">

      <div className="teachers-page">

        {/* HEADER */}

        <div className="page-header">

          <div>

            <h1>Teachers</h1>

            <p>

              Manage faculty members and their information.

            </p>

          </div>

          <button

            className="add-btn"

            onClick={openAddForm}

          >

            <Plus size={18} />

            Add Teacher

          </button>

        </div>

        {/* ADD / EDIT FORM */}

        {showForm && (

          <div className="add-student-form">

            <h2>

              {editingTeacher

                ? "Edit Teacher"

                : "Add New Teacher"}

            </h2>

            <input

              type="text"

              placeholder="Teacher ID"

              value={newTeacher.id}

              onChange={(e) =>

                setNewTeacher({

                  ...newTeacher,

                  id: e.target.value

                })

              }

            />

            <input

              type="text"

              placeholder="Teacher Name"

              value={newTeacher.name}

              onChange={(e) =>

                setNewTeacher({

                  ...newTeacher,

                  name: e.target.value

                })

              }

            />            <input
              type="email"
              placeholder="Email"
              value={newTeacher.email}
              onChange={(e) =>
                setNewTeacher({
                  ...newTeacher,
                  email: e.target.value
                })
              }
            />



           <input

  type="text"

  placeholder="Subject (e.g. Web Development)"

  value={newTeacher.subject}

  onChange={(e) =>

    setNewTeacher({

      ...newTeacher,

      subject: e.target.value

    })

  }

/>

            <select

              value={newTeacher.department}

              onChange={(e) =>

                setNewTeacher({

                  ...newTeacher,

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

              value={newTeacher.designation}

              onChange={(e) =>

                setNewTeacher({

                  ...newTeacher,

                  designation: e.target.value

                })

              }

            >

              <option>Professor</option>

              <option>Associate Professor</option>

              <option>Assistant Professor</option>

              <option>Lecturer</option>

            </select>

            <select

              value={newTeacher.status}

              onChange={(e) =>

                setNewTeacher({

                  ...newTeacher,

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

                  editingTeacher

                    ? handleUpdateTeacher

                    : handleAddTeacher

                }

              >

                {editingTeacher

                  ? "Save Changes"

                  : "Add Teacher"}

              </button>

            </div>

          </div>

        )}

        {/* VIEW TEACHER POPUP */}

        {viewTeacher && (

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

                width: "420px",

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

                  Teacher Details

                </h2>

                <button

                  onClick={() => setViewTeacher(null)}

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

                  fontSize: "28px",

                  fontWeight: "bold",

                  margin: "0 auto 15px"

                }}

              >

                {viewTeacher.name.charAt(0)}

              </div>

              <h3

                style={{

                  textAlign: "center",

                  marginBottom: "5px"

                }}

              >

                {viewTeacher.name}

              </h3>

              <p

                style={{

                  textAlign: "center",

                  marginTop: 0,

                  color: "#666"

                }}

              >

                {viewTeacher.email}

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

                  <strong>Teacher ID:</strong>{" "}

                  {viewTeacher.id}

                </div>

               <div>

  <strong>Subject:</strong>{" "}

  {viewTeacher.subject || "Not specified"}

</div>

                <div>

                  <strong>Designation:</strong>{" "}

                  {viewTeacher.designation}

                </div>

                <div>

                  <strong>Status:</strong>{" "}

                  {viewTeacher.status}

                </div>

              </div>

              <button

                onClick={() => setViewTeacher(null)}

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

              placeholder="Search by name or ID..."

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

        </div>

        {/* TABLE */}

        {apiError && (

          <p role="alert" style={{ color: "#b42318", margin: "12px 0" }}>

            {apiError}

          </p>

        )}

        {loading && <p>Loading teachers...</p>}

        <div className="table-container">

          <table>

            <thead>

              <tr>

                <th>Teacher ID</th>
<th>Teacher</th>
<th>Department</th>
<th>Subject</th>
<th>Designation</th>
<th>Status</th>
<th>Actions</th>

              </tr>

            </thead>

            <tbody>

              {filteredTeachers.map((teacher) => (

                <tr key={teacher.id}>

                  <td>

                    <strong>

                      {teacher.id}

                    </strong>

                  </td>

                  <td>

                    <div className="student-info">

                      <div className="student-avatar">

                        {teacher.name.charAt(0)}

                      </div>

                      <div>

                        <strong>

                          {teacher.name}

                        </strong>

                        <span>

                          {teacher.email}

                        </span>

                      </div>

                    </div>

                  </td>

                  <td>

                    {teacher.department}

                  </td>
<td>
  {teacher.subject || "Not specified"}
</td>
                  <td>

                    {teacher.designation}

                  </td>

                  <td>

                    <span

                      className={

                        teacher.status === "Active"

                          ? "status active-status"

                          : "status inactive-status"

                      }

                    >

                      {teacher.status}

                    </span>

                  </td>

                  <td>

                    <div className="action-buttons">

                      {/* VIEW */}

                      <button

                        title="View"

                        onClick={() =>

                          handleView(teacher)

                        }

                      >

                        <Eye size={16} />

                      </button>

                      {/* EDIT */}

                      <button

                        title="Edit"

                        onClick={() =>

                          handleEdit(teacher)

                        }

                      >

                        <Pencil size={16} />

                      </button>

                      {/* DELETE */}

                      <button

                        title="Delete"

                        onClick={() =>

                          handleDelete(teacher.id)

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

          {!loading && filteredTeachers.length === 0 && (

            <div className="no-results">

              No teachers found.

            </div>

          )}

        </div>

        {/* FOOTER */}

        <div className="table-footer">

          <span>

            Showing {filteredTeachers.length} of{" "}

            {teachers.length} teachers

          </span>

        </div>

      </div>

    </Layout>

  );

}

export default Teachers;