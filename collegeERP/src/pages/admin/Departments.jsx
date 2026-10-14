import { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  Users,
  BookOpen
} from "lucide-react";

const API_URL = "http://localhost:5000/api/departments";

function Departments() {
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState(null);
  const [viewDepartment, setViewDepartment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [departments, setDepartments] = useState([]);

  const emptyDepartment = {
    id: "",
    name: "",
    code: "",
    head: "",
    students: 0,
    courses: 0,
    status: "Active"
  };
  const [newDepartment, setNewDepartment] = useState(emptyDepartment);

  const normalizeDepartment = (department) => ({
    ...department,
    id: department.departmentId || department.id,
    students: Number(department.students || 0),
    courses: Number(department.courses || 0),
    status: department.status || "Active"
  });

  const loadDepartments = async () => {
    try {
      setLoading(true);
      setApiError("");
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error("Could not load departments from the server.");
      const data = await response.json();
      setDepartments(Array.isArray(data) ? data.map(normalizeDepartment) : []);
    } catch (error) {
      setApiError(error.message || "Could not connect to the departments API.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDepartments();
  }, []);

  const filteredDepartments = departments.filter((department) =>
    (department.name || "").toLowerCase().includes(search.toLowerCase()) ||
    (department.code || "").toLowerCase().includes(search.toLowerCase())
  );

  const resetForm = () => {
    setNewDepartment({ ...emptyDepartment });
    setEditingDepartment(null);
    setShowForm(false);
  };

  const handleAddDepartment = async () => {
    if (!newDepartment.id.trim() || !newDepartment.name.trim() || !newDepartment.code.trim() || !newDepartment.head.trim()) {
      alert("Please fill all required fields");
      return;
    }

    try {
      setApiError("");
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          departmentId: newDepartment.id.trim(),
          name: newDepartment.name.trim(),
          code: newDepartment.code.trim().toUpperCase(),
          head: newDepartment.head.trim(),
          students: Number(newDepartment.students) || 0,
          courses: Number(newDepartment.courses) || 0,
          status: newDepartment.status
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || data.error || "Could not add department. Check that its ID and code are unique.");
     setDepartments((current) => [
  ...current,
  normalizeDepartment(data.department || data)
]);
      resetForm();
    } catch (error) {
      setApiError(error.message || "Could not add department.");
      alert(error.message || "Could not add department.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(`Are you sure you want to delete department ${id}?`)) return;
    try {
      setApiError("");
      const response = await fetch(`${API_URL}/${encodeURIComponent(id)}`, { method: "DELETE" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Could not delete department.");
      setDepartments((current) => current.filter((department) => department.id !== id));
      if (viewDepartment?.id === id) setViewDepartment(null);
    } catch (error) {
      setApiError(error.message || "Could not delete department.");
      alert(error.message || "Could not delete department.");
    }
  };

  const handleEdit = (department) => {
    setEditingDepartment(department);
    setNewDepartment({
      id: department.id,
      name: department.name || "",
      code: department.code || "",
      head: department.head || "",
      students: department.students || 0,
      courses: department.courses || 0,
      status: department.status || "Active"
    });
    setShowForm(true);
  };

  const handleUpdateDepartment = async () => {
    if (!newDepartment.id.trim() || !newDepartment.name.trim() || !newDepartment.code.trim() || !newDepartment.head.trim()) {
      alert("Please fill all required fields");
      return;
    }

    try {
      setApiError("");
      const response = await fetch(`${API_URL}/${encodeURIComponent(editingDepartment.id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          departmentId: newDepartment.id.trim(),
          name: newDepartment.name.trim(),
          code: newDepartment.code.trim().toUpperCase(),
          head: newDepartment.head.trim(),
          students: Number(newDepartment.students) || 0,
          courses: Number(newDepartment.courses) || 0,
          status: newDepartment.status
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || data.error || "Could not update department.");
     const updated = normalizeDepartment(data.department || data);
      setDepartments((current) => current.map((department) => department.id === editingDepartment.id ? updated : department));
      setViewDepartment((current) => current?.id === editingDepartment.id ? updated : current);
      resetForm();
    } catch (error) {
      setApiError(error.message || "Could not update department.");
      alert(error.message || "Could not update department.");
    }
  };

  const openAddForm = () => {
    setEditingDepartment(null);
    setNewDepartment({ ...emptyDepartment });
    setShowForm(true);
  };

  const closeForm = () => resetForm();

  const handleView = (department) => setViewDepartment(department);

  return (
    <Layout role="admin">

      <div className="departments-page">


        {/* HEADER */}

        <div className="page-header">

          <div>
            <h1>Departments</h1>

            <p>
              Manage academic departments and their details.
            </p>
          </div>


          <button
            className="add-btn"
            onClick={openAddForm}
          >
            <Plus size={18} />
            Add Department
          </button>

        </div>


        {apiError && (
          <p style={{ color: "#b91c1c", margin: "12px 0" }}>{apiError}</p>
        )}

        {loading && <p>Loading departments...</p>}

        {/* ADD / EDIT FORM */}

        {showForm && (

          <div className="add-student-form">

            <h2>
              {editingDepartment
                ? "Edit Department"
                : "Add New Department"}
            </h2>


            <input
              type="text"
              placeholder="Department ID"
              value={newDepartment.id}
              onChange={(e) =>
                setNewDepartment({
                  ...newDepartment,
                  id: e.target.value
                })
              }
            />


            <input
              type="text"
              placeholder="Department Name"
              value={newDepartment.name}
              onChange={(e) =>
                setNewDepartment({
                  ...newDepartment,
                  name: e.target.value
                })
              }
            />


            <input
              type="text"
              placeholder="Department Code"
              value={newDepartment.code}
              onChange={(e) =>
                setNewDepartment({
                  ...newDepartment,
                  code: e.target.value
                })
              }
            />


            <input
              type="text"
              placeholder="Department Head"
              value={newDepartment.head}
              onChange={(e) =>
                setNewDepartment({
                  ...newDepartment,
                  head: e.target.value
                })
              }
            />


            <input
              type="number"
              placeholder="Number of Students"
              value={newDepartment.students}
              onChange={(e) =>
                setNewDepartment({
                  ...newDepartment,
                  students: e.target.value
                })
              }
            />


            <input
              type="number"
              placeholder="Number of Courses"
              value={newDepartment.courses}
              onChange={(e) =>
                setNewDepartment({
                  ...newDepartment,
                  courses: e.target.value
                })
              }
            />


            <select
              value={newDepartment.status}
              onChange={(e) =>
                setNewDepartment({
                  ...newDepartment,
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
                  editingDepartment
                    ? handleUpdateDepartment
                    : handleAddDepartment
                }
              >
                {editingDepartment
                  ? "Save Changes"
                  : "Add Department"}
              </button>

            </div>

          </div>

        )}


        {/* VIEW DEPARTMENT POPUP */}

        {viewDepartment && (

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
                  Department Details
                </h2>


                <button
                  onClick={() => setViewDepartment(null)}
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
                  fontSize: "24px",
                  fontWeight: "bold",
                  margin: "0 auto 15px"
                }}
              >
                {viewDepartment.code}
              </div>


              <h3
                style={{
                  textAlign: "center",
                  marginBottom: "5px"
                }}
              >
                {viewDepartment.name}
              </h3>


              <p
                style={{
                  textAlign: "center",
                  marginTop: 0,
                  color: "#666"
                }}
              >
                {viewDepartment.code}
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
                  <strong>Department ID:</strong>{" "}
                  {viewDepartment.id}
                </div>


                <div>
                  <strong>Department Head:</strong>{" "}
                  {viewDepartment.head}
                </div>


                <div>
                  <strong>Students:</strong>{" "}
                  {viewDepartment.students}
                </div>


                <div>
                  <strong>Courses:</strong>{" "}
                  {viewDepartment.courses}
                </div>


                <div>
                  <strong>Status:</strong>{" "}
                  {viewDepartment.status}
                </div>

              </div>


              <button
                onClick={() => setViewDepartment(null)}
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


        {/* SEARCH */}

        <div className="filters">

          <div className="search-box">

            <Search size={18} />

            <input
              type="text"
              placeholder="Search department or code..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />

          </div>

        </div>


        {/* DEPARTMENT CARDS */}

        <div className="department-cards">

          {filteredDepartments.map((department) => (

            <div
              className="department-card"
              key={department.id}
            >


              <div className="department-card-header">

                <div className="department-code">
                  {department.code}
                </div>


                <span
                  className={
                    department.status === "Active"
                      ? "status active-status"
                      : "status inactive-status"
                  }
                >
                  {department.status}
                </span>

              </div>


              <h3>
                {department.name}
              </h3>


              <p className="department-head">
                Head: {department.head}
              </p>


              <div className="department-stats">

                <div>

                  <Users size={17} />

                  <span>
                    <strong>
                      {department.students}
                    </strong>
                    Students
                  </span>

                </div>


                <div>

                  <BookOpen size={17} />

                  <span>
                    <strong>
                      {department.courses}
                    </strong>
                    Courses
                  </span>

                </div>

              </div>


              <div className="department-actions">


                <button
                  onClick={() =>
                    handleView(department)
                  }
                >
                  <Eye size={16} />
                  View
                </button>


                <button
                  onClick={() =>
                    handleEdit(department)
                  }
                >
                  <Pencil size={16} />
                  Edit
                </button>


                <button
                  className="delete-btn"
                  onClick={() =>
                    handleDelete(department.id)
                  }
                >
                  <Trash2 size={16} />
                </button>

              </div>

            </div>

          ))}

        </div>


        {filteredDepartments.length === 0 && (

          <div className="no-results">
            No departments found.
          </div>

        )}

      </div>

    </Layout>
  );
}

export default Departments;