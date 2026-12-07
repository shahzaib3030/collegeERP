import { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  Users,
  BookOpen,
} from "lucide-react";

const API_URL = `${import.meta.env.VITE_API_URL}/departments`;

const emptyDepartment = {
  id: "",
  name: "",
  head: "",
  students: 0,
  courses: 0,
  status: "Active",
};

function Departments() {
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState(null);
  const [viewDepartment, setViewDepartment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [departments, setDepartments] = useState([]);
  const [newDepartment, setNewDepartment] = useState({ ...emptyDepartment });

  const getHeaders = (json = false) => ({
    ...(json ? { "Content-Type": "application/json" } : {}),
    Authorization: `Bearer ${sessionStorage.getItem("token")}`,
  });

  const normalizeDepartment = (department) => ({
    ...department,
    id: department.departmentId || department.id || department._id,
    students: Number(department.students || 0),
    courses: Number(department.courses || 0),
    status: department.status || "Active",
  });

  const loadDepartments = async () => {
    try {
      setLoading(true);
      setApiError("");

      const response = await fetch(API_URL, {
        headers: getHeaders(),
      });

      if (!response.ok) {
        throw new Error("Could not load departments from the server.");
      }

      const data = await response.json();

      setDepartments(
        Array.isArray(data) ? data.map(normalizeDepartment) : []
      );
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
    (department.name || "").toLowerCase().includes(search.toLowerCase())
  );

  const resetForm = () => {
    setNewDepartment({ ...emptyDepartment });
    setEditingDepartment(null);
    setShowForm(false);
  };

  const handleAddDepartment = async () => {
    if (!newDepartment.name.trim() || !newDepartment.head.trim()) {
      alert("Please fill all required fields");
      return;
    }

    try {
      setApiError("");

      const response = await fetch(API_URL, {
        method: "POST",
        headers: getHeaders(true),
        body: JSON.stringify({
          name: newDepartment.name.trim(),
          head: newDepartment.head.trim(),
          students: Number(newDepartment.students) || 0,
          courses: Number(newDepartment.courses) || 0,
          status: newDepartment.status,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || data.error || "Could not add department."
        );
      }

      await loadDepartments();
      resetForm();
    } catch (error) {
      setApiError(error.message || "Could not add department.");
      alert(error.message || "Could not add department.");
    }
  };

  const handleDelete = async (department) => {
    if (
      !window.confirm(
        `Are you sure you want to delete department ${department.name}?`
      )
    ) {
      return;
    }

    try {
      setApiError("");

      const response = await fetch(
        `${API_URL}/${encodeURIComponent(department.id)}`,
        {
          method: "DELETE",
          headers: getHeaders(),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Could not delete department.");
      }

      setDepartments((current) =>
        current.filter((item) => item.id !== department.id)
      );

      if (viewDepartment?.id === department.id) {
        setViewDepartment(null);
      }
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
      head: department.head || "",
      students: department.students || 0,
      courses: department.courses || 0,
      status: department.status || "Active",
    });
    setShowForm(true);
  };

  const handleUpdateDepartment = async () => {
    if (
      !newDepartment.id ||
      !newDepartment.name.trim() ||
      !newDepartment.head.trim()
    ) {
      alert("Please fill all required fields");
      return;
    }

    try {
      setApiError("");

      const response = await fetch(
        `${API_URL}/${encodeURIComponent(editingDepartment.id)}`,
        {
          method: "PUT",
          headers: getHeaders(true),
          body: JSON.stringify({
            departmentId: newDepartment.id,
            name: newDepartment.name.trim(),
            head: newDepartment.head.trim(),
            students: Number(newDepartment.students) || 0,
            courses: Number(newDepartment.courses) || 0,
            status: newDepartment.status,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || data.error || "Could not update department."
        );
      }

      const updated = normalizeDepartment(data.department || data);

      setDepartments((current) =>
        current.map((department) =>
          department.id === editingDepartment.id ? updated : department
        )
      );

      setViewDepartment((current) =>
        current?.id === editingDepartment.id ? updated : current
      );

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

  const updateField = (field, value) => {
    setNewDepartment((current) => ({ ...current, [field]: value }));
  };

  const currentDate = new Date().toLocaleDateString("en-IN");

  return (
    <Layout role="admin">
      <div className="departments-page">
        <div className="page-header">
          <div>
            <h1>Departments</h1>
            <p>Manage academic departments and their details.</p>
          </div>

          <button className="add-btn" onClick={openAddForm}>
            <Plus size={18} />
            Add Department
          </button>
        </div>

        {apiError && (
          <p style={{ color: "#b91c1c", margin: "12px 0" }}>{apiError}</p>
        )}

        {loading && <p>Loading departments...</p>}

        {showForm && (
          <div className="add-student-form">
            <h2>{editingDepartment ? "Edit Department" : "Add New Department"}</h2>

            <input
              type="text"
              placeholder="Department Name"
              value={newDepartment.name}
              onChange={(e) => updateField("name", e.target.value)}
            />

            <input
              type="text"
              placeholder="Department Head"
              value={newDepartment.head}
              onChange={(e) => updateField("head", e.target.value)}
            />

            <input
              type="number"
              placeholder="Number of Students"
              value={newDepartment.students}
              onChange={(e) => updateField("students", e.target.value)}
            />

            <input
              type="number"
              placeholder="Number of Courses"
              value={newDepartment.courses}
              onChange={(e) => updateField("courses", e.target.value)}
            />

            <select
              value={newDepartment.status}
              onChange={(e) => updateField("status", e.target.value)}
            >
              <option>Active</option>
              <option>Inactive</option>
            </select>

            <div className="form-buttons">
              <button onClick={resetForm}>Cancel</button>
              <button
                className="add-btn"
                onClick={
                  editingDepartment
                    ? handleUpdateDepartment
                    : handleAddDepartment
                }
              >
                {editingDepartment ? "Save Changes" : "Add Department"}
              </button>
            </div>
          </div>
        )}

        {viewDepartment && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.55)",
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
                <h2 style={{ margin: 0 }}>Department Details</h2>
                <button
                  onClick={() => setViewDepartment(null)}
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
                  fontSize: "24px",
                  fontWeight: "bold",
                  margin: "0 auto 15px",
                }}
              >
                {viewDepartment.name?.charAt(0)?.toUpperCase() || "D"}
              </div>

              <h3 style={{ textAlign: "center", marginBottom: "5px" }}>
                {viewDepartment.name}
              </h3>

              <div
                style={{
                  marginTop: "20px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
              >
                <div><strong>Department ID:</strong> {viewDepartment.id}</div>
                <div><strong>Department Head:</strong> {viewDepartment.head}</div>
                <div><strong>Students:</strong> {viewDepartment.students}</div>
                <div><strong>Courses:</strong> {viewDepartment.courses}</div>
                <div><strong>Status:</strong> {viewDepartment.status}</div>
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
                  color: "white",
                }}
              >
                Close
              </button>
            </div>
          </div>
        )}

        <div className="filters">
          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search department by name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="department-cards">
          {!loading &&
            filteredDepartments.map((department) => (
              <div className="department-card" key={department.id}>
                <div className="department-card-header">
                  <div className="department-code">
                    {department.name?.charAt(0)?.toUpperCase() || "D"}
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

                <h3>{department.name}</h3>
                <p className="department-head">Head: {department.head || "Not assigned"}</p>

                <div className="department-stats">
                  <div>
                    <Users size={17} />
                    <span>
                      <strong>{department.students}</strong>
                      Students
                    </span>
                  </div>

                  <div>
                    <BookOpen size={17} />
                    <span>
                      <strong>{department.courses}</strong>
                      Courses
                    </span>
                  </div>
                </div>

                <div className="department-actions">
                  <button onClick={() => setViewDepartment(department)}>
                    <Eye size={16} />
                    View
                  </button>

                  <button onClick={() => handleEdit(department)}>
                    <Pencil size={16} />
                    Edit
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(department)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
        </div>

        {!loading && filteredDepartments.length === 0 && (
          <div className="no-results">
            {search ? "No departments match your search." : "No departments found."}
          </div>
        )}
      </div>
    </Layout>
  );
}

export default Departments;