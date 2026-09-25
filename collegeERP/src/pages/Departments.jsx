import { useState } from "react";
import Layout from "../components/Layout";
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  Users,
  BookOpen
} from "lucide-react";

function Departments() {

  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState(null);
  const [viewDepartment, setViewDepartment] = useState(null);

  const [newDepartment, setNewDepartment] = useState({
    id: "",
    name: "",
    code: "",
    head: "",
    students: 0,
    courses: 0,
    status: "Active"
  });

  const [departments, setDepartments] = useState([
    {
      id: "DEP001",
      name: "Computer Science",
      code: "CSE",
      head: "Dr. Rajesh Kumar",
      students: 420,
      courses: 12,
      status: "Active"
    },
    {
      id: "DEP002",
      name: "Information Technology",
      code: "IT",
      head: "Dr. Neha Sharma",
      students: 310,
      courses: 10,
      status: "Active"
    },
    {
      id: "DEP003",
      name: "Electronics & Communication",
      code: "ECE",
      head: "Dr. Priya Mehta",
      students: 280,
      courses: 11,
      status: "Active"
    },
    {
      id: "DEP004",
      name: "Mechanical Engineering",
      code: "ME",
      head: "Amit Verma",
      students: 240,
      courses: 9,
      status: "Active"
    },
    {
      id: "DEP005",
      name: "Civil Engineering",
      code: "CE",
      head: "Dr. Anil Sharma",
      students: 185,
      courses: 8,
      status: "Active"
    },
    {
      id: "DEP006",
      name: "Electrical Engineering",
      code: "EE",
      head: "Dr. Sunil Gupta",
      students: 195,
      courses: 9,
      status: "Active"
    }
  ]);


  // SEARCH

  const filteredDepartments = departments.filter((department) => {

    return (
      department.name
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      department.code
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  });


  // ADD DEPARTMENT

  const handleAddDepartment = () => {

    if (
      !newDepartment.id ||
      !newDepartment.name ||
      !newDepartment.code ||
      !newDepartment.head
    ) {
      alert("Please fill all required fields");
      return;
    }

    setDepartments([
      ...departments,
      {
        ...newDepartment,
        students: Number(newDepartment.students),
        courses: Number(newDepartment.courses)
      }
    ]);

    setNewDepartment({
      id: "",
      name: "",
      code: "",
      head: "",
      students: 0,
      courses: 0,
      status: "Active"
    });

    setShowForm(false);
  };


  // DELETE DEPARTMENT

  const handleDelete = (id) => {

    setDepartments(
      departments.filter(
        (department) => department.id !== id
      )
    );
  };


  // EDIT DEPARTMENT

  const handleEdit = (department) => {

    setEditingDepartment(department);

    setNewDepartment({
      id: department.id,
      name: department.name,
      code: department.code,
      head: department.head,
      students: department.students,
      courses: department.courses,
      status: department.status
    });

    setShowForm(true);
  };


  // UPDATE DEPARTMENT

  const handleUpdateDepartment = () => {

    if (
      !newDepartment.id ||
      !newDepartment.name ||
      !newDepartment.code ||
      !newDepartment.head
    ) {
      alert("Please fill all required fields");
      return;
    }

    setDepartments(
      departments.map((department) =>
        department.id === editingDepartment.id
          ? {
              ...newDepartment,
              students: Number(newDepartment.students),
              courses: Number(newDepartment.courses)
            }
          : department
      )
    );

    setEditingDepartment(null);

    setNewDepartment({
      id: "",
      name: "",
      code: "",
      head: "",
      students: 0,
      courses: 0,
      status: "Active"
    });

    setShowForm(false);
  };


  // OPEN ADD FORM

  const openAddForm = () => {

    setEditingDepartment(null);

    setNewDepartment({
      id: "",
      name: "",
      code: "",
      head: "",
      students: 0,
      courses: 0,
      status: "Active"
    });

    setShowForm(true);
  };


  // CLOSE FORM

  const closeForm = () => {

    setShowForm(false);
    setEditingDepartment(null);

    setNewDepartment({
      id: "",
      name: "",
      code: "",
      head: "",
      students: 0,
      courses: 0,
      status: "Active"
    });
  };


  // VIEW DEPARTMENT

  const handleView = (department) => {
    setViewDepartment(department);
  };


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