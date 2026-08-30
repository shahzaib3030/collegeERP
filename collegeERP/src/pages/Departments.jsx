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

  const departments = [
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
  ];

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

  return (
    <Layout role="admin">

      <div className="departments-page">

        {/* Header */}

        <div className="page-header">

          <div>
            <h1>Departments</h1>
            <p>
              Manage academic departments and their details.
            </p>
          </div>

          <button className="add-btn">
            <Plus size={18} />
            Add Department
          </button>

        </div>


        {/* Search */}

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


        {/* Department Cards */}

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

                <span className="status active-status">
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

                <button>
                  <Eye size={16} />
                  View
                </button>

                <button>
                  <Pencil size={16} />
                  Edit
                </button>

                <button className="delete-btn">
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