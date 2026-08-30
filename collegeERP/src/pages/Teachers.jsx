import { useState } from "react";
import Layout from "../components/Layout";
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

  const teachers = [
    {
      id: "TCH001",
      name: "Dr. Rajesh Kumar",
      email: "rajesh.kumar@college.edu",
      department: "Computer Science",
      designation: "Professor",
      status: "Active"
    },
    {
      id: "TCH002",
      name: "Dr. Neha Sharma",
      email: "neha.sharma@college.edu",
      department: "Information Technology",
      designation: "Associate Professor",
      status: "Active"
    },
    {
      id: "TCH003",
      name: "Amit Verma",
      email: "amit.verma@college.edu",
      department: "Mechanical",
      designation: "Assistant Professor",
      status: "Active"
    },
    {
      id: "TCH004",
      name: "Dr. Priya Mehta",
      email: "priya.mehta@college.edu",
      department: "Electronics",
      designation: "Professor",
      status: "Active"
    },
    {
      id: "TCH005",
      name: "Sandeep Singh",
      email: "sandeep.singh@college.edu",
      department: "Computer Science",
      designation: "Assistant Professor",
      status: "Inactive"
    }
  ];

  const filteredTeachers = teachers.filter((teacher) => {
    const matchesSearch =
      teacher.name.toLowerCase().includes(search.toLowerCase()) ||
      teacher.id.toLowerCase().includes(search.toLowerCase());

    const matchesDepartment =
      department === "All" ||
      teacher.department === department;

    return matchesSearch && matchesDepartment;
  });

  return (
    <Layout role="admin">

      <div className="teachers-page">

        {/* Header */}

        <div className="page-header">

          <div>
            <h1>Teachers</h1>
            <p>
              Manage faculty members and their information.
            </p>
          </div>

          <button className="add-btn">
            <Plus size={18} />
            Add Teacher
          </button>

        </div>


        {/* Filters */}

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


        {/* Table */}

        <div className="table-container">

          <table>

            <thead>

              <tr>
                <th>Teacher ID</th>
                <th>Teacher</th>
                <th>Department</th>
                <th>Designation</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>

            </thead>


            <tbody>

              {filteredTeachers.map((teacher) => (

                <tr key={teacher.id}>

                  <td>
                    <strong>{teacher.id}</strong>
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

                      <button title="View">
                        <Eye size={16} />
                      </button>

                      <button title="Edit">
                        <Pencil size={16} />
                      </button>

                      <button title="Delete">
                        <Trash2 size={16} />
                      </button>

                    </div>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>


          {filteredTeachers.length === 0 && (
            <div className="no-results">
              No teachers found.
            </div>
          )}

        </div>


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