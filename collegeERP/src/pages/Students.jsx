import { useState } from "react";
import Layout from "../components/Layout";
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2
} from "lucide-react";

function Students() {

  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All");
  const [semester, setSemester] = useState("All");

  const students = [
    {
      id: "STU001",
      name: "Rahul Sharma",
      email: "rahul@gmail.com",
      department: "Computer Science",
      semester: "5th",
      status: "Active"
    },
    {
      id: "STU002",
      name: "Aman Kumar",
      email: "aman@gmail.com",
      department: "Information Technology",
      semester: "5th",
      status: "Active"
    },
    {
      id: "STU003",
      name: "Priya Singh",
      email: "priya@gmail.com",
      department: "Computer Science",
      semester: "3rd",
      status: "Active"
    },
    {
      id: "STU004",
      name: "Arjun Mehta",
      email: "arjun@gmail.com",
      department: "Mechanical",
      semester: "7th",
      status: "Inactive"
    },
    {
      id: "STU005",
      name: "Simran Kaur",
      email: "simran@gmail.com",
      department: "Electronics",
      semester: "5th",
      status: "Active"
    }
  ];

  const filteredStudents = students.filter((student) => {

    const matchesSearch =
      student.name.toLowerCase().includes(search.toLowerCase()) ||
      student.id.toLowerCase().includes(search.toLowerCase());

    const matchesDepartment =
      department === "All" ||
      student.department === department;

    const matchesSemester =
      semester === "All" ||
      student.semester === semester;

    return (
      matchesSearch &&
      matchesDepartment &&
      matchesSemester
    );
  });

  return (
    <Layout role="admin">

      <div className="students-page">

        {/* Header */}

        <div className="page-header">

          <div>
            <h1>Students</h1>
            <p>
              Manage and view all registered students.
            </p>
          </div>

          <button className="add-btn">
            <Plus size={18} />
            Add Student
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


        {/* Table */}

        <div className="table-container">

          <table>

            <thead>

              <tr>
                <th>Student ID</th>
                <th>Student</th>
                <th>Department</th>
                <th>Semester</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>

            </thead>


            <tbody>

              {filteredStudents.map((student) => (

                <tr key={student.id}>

                  <td>
                    <strong>
                      {student.id}
                    </strong>
                  </td>


                  <td>

                    <div className="student-info">

                      <div className="student-avatar">
                        {student.name.charAt(0)}
                      </div>

                      <div>
                        <strong>
                          {student.name}
                        </strong>

                        <span>
                          {student.email}
                        </span>
                      </div>

                    </div>

                  </td>


                  <td>
                    {student.department}
                  </td>


                  <td>
                    {student.semester}
                  </td>


                  <td>

                    <span
                      className={
                        student.status === "Active"
                          ? "status active-status"
                          : "status inactive-status"
                      }
                    >
                      {student.status}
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


          {filteredStudents.length === 0 && (

            <div className="no-results">
              No students found.
            </div>

          )}

        </div>


        {/* Footer */}

        <div className="table-footer">

          <span>
            Showing {filteredStudents.length} of{" "}
            {students.length} students
          </span>

        </div>

      </div>

    </Layout>
  );
}

export default Students;