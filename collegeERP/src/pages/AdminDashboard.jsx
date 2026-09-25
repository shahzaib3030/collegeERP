import { useState } from "react";
import Layout from "../components/Layout";

import {
  Users,
  GraduationCap,
  Building2,
  BookOpen,
  TrendingUp,
  UserCheck,
  UserX,
  Clock,
  Plus,
  Trash2,
  Bell,
  CalendarDays,
  BarChart3
} from "lucide-react";

function AdminDashboard() {

  // -----------------------------
  // Statistics
  // -----------------------------
  const statistics = [
    {
      title: "Total Students",
      value: "1,250",
      info: "+8% from last month",
      icon: GraduationCap
    },
    {
      title: "Total Teachers",
      value: "85",
      info: "+3 new this month",
      icon: Users
    },
    {
      title: "Departments",
      value: "12",
      info: "All departments active",
      icon: Building2
    },
    {
      title: "Total Courses",
      value: "48",
      info: "Across all departments",
      icon: BookOpen
    }
  ];


  // -----------------------------
  // Departments
  // -----------------------------
  const [departments, setDepartments] = useState([
    {
      id: 1,
      name: "Computer Science",
      students: 420
    },
    {
      id: 2,
      name: "Information Technology",
      students: 310
    },
    {
      id: 3,
      name: "Electronics",
      students: 280
    },
    {
      id: 4,
      name: "Mechanical",
      students: 240
    }
  ]);


  // Delete department
  const deleteDepartment = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this department?"
    );

    if (confirmed) {
      setDepartments(
        departments.filter((department) => department.id !== id)
      );
    }
  };


  // -----------------------------
  // Current Date
  // -----------------------------
  const today = new Date();

  const currentDate = today.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });


  return (
    <Layout role="admin">

      <div className="dashboard">

        {/* ================= HEADER ================= */}

        <div className="dashboard-header">

          <div>
            <h1>Admin Dashboard</h1>

            <p>
              Here's an overview of your college today.
            </p>
          </div>

          <div className="date-box">
            <CalendarDays size={18} />
            {currentDate}
          </div>

        </div>


        {/* ================= STATISTICS ================= */}

        <div className="stats">

          {statistics.map((stat) => {

            const Icon = stat.icon;

            return (
              <div className="stat-card" key={stat.title}>

                <div className="stat-icon">
                  <Icon size={22} />
                </div>

                <div>

                  <span>{stat.title}</span>

                  <h2>{stat.value}</h2>

                  <small>
                    {stat.info}
                  </small>

                </div>

              </div>
            );

          })}

        </div>


        {/* ================= MIDDLE SECTION ================= */}

        <div className="dashboard-grid">


          {/* Attendance */}

          <div className="dashboard-panel">

            <div className="panel-header">

              <div>

                <h3>Today's Attendance</h3>

                <p>
                  Overall student attendance
                </p>

              </div>

              <TrendingUp size={20} />

            </div>


            <div className="attendance-number">

              <strong>87%</strong>

              <span>
                Average Attendance
              </span>

            </div>


            <div className="attendance-bar">

              <div
                className="attendance-fill"
                style={{ width: "87%" }}
              ></div>

            </div>


            <div className="attendance-details">

              <div>

                <UserCheck size={18} />

                <span>
                  Present
                </span>

                <strong>
                  1,087
                </strong>

              </div>


              <div>

                <UserX size={18} />

                <span>
                  Absent
                </span>

                <strong>
                  163
                </strong>

              </div>

            </div>

          </div>


          {/* Recent Activity */}

          <div className="dashboard-panel">

            <div className="panel-header">

              <div>

                <h3>Recent Activity</h3>

                <p>
                  Latest system activities
                </p>

              </div>

              <Bell size={20} />

            </div>


            <div className="activity-list">


              <div className="activity">

                <div className="activity-icon">
                  <GraduationCap size={18} />
                </div>

                <div>

                  <strong>
                    New student registered
                  </strong>

                  <p>
                    Rahul Sharma joined CSE
                  </p>

                </div>

                <span>
                  10 min ago
                </span>

              </div>


              <div className="activity">

                <div className="activity-icon">
                  <UserCheck size={18} />
                </div>

                <div>

                  <strong>
                    Attendance completed
                  </strong>

                  <p>
                    Computer Networks - CSE 5th Sem
                  </p>

                </div>

                <span>
                  35 min ago
                </span>

              </div>


              <div className="activity">

                <div className="activity-icon">
                  <BookOpen size={18} />
                </div>

                <div>

                  <strong>
                    New course added
                  </strong>

                  <p>
                    Artificial Intelligence
                  </p>

                </div>

                <span>
                  1 hr ago
                </span>

              </div>


            </div>

          </div>

        </div>


        {/* ================= PERFORMANCE ================= */}

        <div className="dashboard-grid">


          <div className="dashboard-panel">

            <div className="panel-header">

              <div>

                <h3>Student Performance</h3>

                <p>
                  Overall academic performance
                </p>

              </div>

              <BarChart3 size={20} />

            </div>


            <div className="attendance-details">

              <div>

                <GraduationCap size={18} />

                <span>
                  Excellent
                </span>

                <strong>
                  32%
                </strong>

              </div>


              <div>

                <TrendingUp size={18} />

                <span>
                  Good
                </span>

                <strong>
                  45%
                </strong>

              </div>


              <div>

                <Clock size={18} />

                <span>
                  Needs Improvement
                </span>

                <strong>
                  23%
                </strong>

              </div>

            </div>

          </div>


          {/* Upcoming */}

          <div className="dashboard-panel">

            <div className="panel-header">

              <div>

                <h3>Upcoming</h3>

                <p>
                  Important events and notices
                </p>

              </div>

              <Clock size={20} />

            </div>


            <div className="upcoming">

              <div>

                <strong>
                  Mid Semester Exams
                </strong>

                <span>
                  10 September
                </span>

              </div>


              <div>

                <strong>
                  Assignment Submission
                </strong>

                <span>
                  5 September
                </span>

              </div>


              <div>

                <strong>
                  Faculty Meeting
                </strong>

                <span>
                  2 September • 11:00 AM
                </span>

              </div>

            </div>

          </div>

        </div>


        {/* ================= DEPARTMENT MANAGEMENT ================= */}

        <div className="dashboard-panel">

          <div className="panel-header">

            <div>

              <h3>
                Department Management
              </h3>

              <p>
                Manage college departments
              </p>

            </div>


            <button
              className="add-department-btn"
              onClick={() => {
                alert(
                  "Add Department feature will be connected to the backend next."
                );
              }}
            >
              <Plus size={17} />
              Add Department
            </button>

          </div>


          <div className="department-cards">

            {departments.map((department) => (

              <div
                className="department-card"
                key={department.id}
              >

                <div>

                  <Building2 size={22} />

                  <h4>
                    {department.name}
                  </h4>

                  <p>
                    {department.students} Students
                  </p>

                </div>


                <div className="department-actions">

                  <button
                    className="delete-btn"
                    onClick={() =>
                      deleteDepartment(department.id)
                    }
                    title="Delete Department"
                  >
                    <Trash2 size={17} />
                  </button>

                </div>

              </div>

            ))}

          </div>

        </div>


        {/* ================= QUICK ACTIONS ================= */}

        <div className="dashboard-panel">

          <div className="panel-header">

            <div>

              <h3>
                Quick Actions
              </h3>

              <p>
                Frequently used administrator tools
              </p>

            </div>

          </div>


          <div className="quick-actions">


            <button
              onClick={() =>
                alert("Student Management will be added next.")
              }
            >
              <GraduationCap size={22} />

              <span>
                Manage Students
              </span>
            </button>


            <button
              onClick={() =>
                alert("Teacher Management will be added next.")
              }
            >
              <Users size={22} />

              <span>
                Manage Teachers
              </span>
            </button>


            <button
              onClick={() =>
                alert("Course Management will be added next.")
              }
            >
              <BookOpen size={22} />

              <span>
                Manage Courses
              </span>
            </button>


            <button
              onClick={() =>
                alert("Attendance Analytics will be added next.")
              }
            >
              <BarChart3 size={22} />

              <span>
                Attendance Analytics
              </span>
            </button>


          </div>

        </div>


      </div>

    </Layout>
  );
}

export default AdminDashboard;