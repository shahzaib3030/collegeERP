import { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import { useNavigate } from "react-router-dom";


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
const navigate = useNavigate();
const [totalStudents, setTotalStudents] = useState(0);
const [totalTeachers, setTotalTeachers] = useState(0);
const [totalDepartments, setTotalDepartments] = useState(0);
const [totalCourses, setTotalCourses] = useState(0);
const [attendancePercentage, setAttendancePercentage] = useState(0);
const [totalPresent, setTotalPresent] = useState(0);
const [totalAbsent, setTotalAbsent] = useState(0);


useEffect(() => {
  // Fetch students
  fetch("http://localhost:5000/api/students")
    .then((response) => {
      if (!response.ok) {
        throw new Error("Failed to fetch students");
      }
      return response.json();
    })
    .then((students) => {
      setTotalStudents(
        Array.isArray(students) ? students.length : 0
      );
    })
    .catch((error) => {
      console.error("Error fetching students:", error);
    });

  // Fetch teachers
  fetch("http://localhost:5000/api/teachers")
    .then((response) => {
      if (!response.ok) {
        throw new Error("Failed to fetch teachers");
      }
      return response.json();
    })
    .then((teachers) => {
      setTotalTeachers(
        Array.isArray(teachers) ? teachers.length : 0
      );
    })
    .catch((error) => {
      console.error("Error fetching teachers:", error);
    });

  // Fetch departments
  fetch("http://localhost:5000/api/departments")
    .then((response) => {
      if (!response.ok) {
        throw new Error("Failed to fetch departments");
      }
      return response.json();
    })
    .then((departments) => {
      setTotalDepartments(
        Array.isArray(departments) ? departments.length : 0
      );
    })
    .catch((error) => {
      console.error("Error fetching departments:", error);
    });
    
  // Fetch courses
  fetch("http://localhost:5000/api/courses")
    .then((response) => {
      if (!response.ok) {
        throw new Error("Failed to fetch courses");
      }
      return response.json();
    })
    .then((courses) => {
      setTotalCourses(
        Array.isArray(courses) ? courses.length : 0
      );
    })
    .catch((error) => {
      console.error("Error fetching courses:", error);
    });

  // Fetch attendance
  
  
  // Fetch attendance for a selected date
  const fetchAttendanceForDate = (selectedDate) => {
    fetch("http://localhost:5000/api/attendance")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch attendance");
        }
        return response.json();
      })
      .then((records) => {
        if (!Array.isArray(records)) {
          throw new Error("Invalid attendance data");
        }

        const selectedRecords = records.filter(
          (record) => record.date === selectedDate
        );

        const present = selectedRecords.filter(
          (record) => record.present === true
        ).length;

        const absent = selectedRecords.filter(
          (record) => record.present === false
        ).length;

        const total = present + absent;

        setTotalPresent(present);
        setTotalAbsent(absent);

        setAttendancePercentage(
          total > 0 ? Math.round((present / total) * 100) : 0
        );
      })
      .catch((error) => {
        console.error("Error fetching attendance:", error);
      });
  };

  // Initially display today's attendance
  const now = new Date();
  const todayString =
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
const selectedDate =
  localStorage.getItem("attendanceSelectedDate") || todayString;

fetchAttendanceForDate(selectedDate);
  // Remember the date selected on the Attendance page
 const handleAttendanceDateChanged = (event) => {
  const selectedDate = event.detail?.date;

  if (selectedDate) {
    localStorage.setItem("attendanceSelectedDate", selectedDate);
    fetchAttendanceForDate(selectedDate);
  }
};

  // Refresh after attendance is saved
 const handleAttendanceUpdated = (event) => {
  const selectedDate =
    event.detail?.date ||
    localStorage.getItem("attendanceSelectedDate") ||
    todayString;

  localStorage.setItem("attendanceSelectedDate", selectedDate);
  fetchAttendanceForDate(selectedDate);
};

  window.addEventListener(
    "attendanceDateChanged",
    handleAttendanceDateChanged
  );

  window.addEventListener(
    "attendanceUpdated",
    handleAttendanceUpdated
  );

  return () => {
    window.removeEventListener(
      "attendanceDateChanged",
      handleAttendanceDateChanged
    );

    window.removeEventListener(
      "attendanceUpdated",
      handleAttendanceUpdated
    );
  };
}, []);
  // -----------------------------
  // Statistics
  // -----------------------------
  const statistics = [
   {
  title: "Total Students",
  value: totalStudents.toLocaleString("en-IN"),
  info: "Registered students",
  icon: GraduationCap
},
{
  title: "Total Teachers",
  value: totalTeachers.toLocaleString("en-IN"),
  info: "Registered teachers",
  icon: Users
},
   {
  title: "Departments",
  value: totalDepartments.toLocaleString("en-IN"),
  info: "Registered departments",
  icon: Building2
},
   {
  title: "Courses",
  value: totalCourses.toLocaleString("en-IN"),
  info: "Registered courses",
  icon: BookOpen
},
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

  <strong>{attendancePercentage}%</strong>

  <span>
    Average Attendance
  </span>

</div>


         <div className="attendance-bar">
  <div
    className="attendance-fill"
    style={{ width: `${attendancePercentage}%` }}
  ></div>
</div>

            <div className="attendance-details">

              <div>

                <UserCheck size={18} />

                <span>
                  Present
                </span>

<strong>
  {totalPresent.toLocaleString("en-IN")}
</strong>

              </div>


              <div>

                <UserX size={18} />

                <span>
                  Absent
                </span>

              <strong>
  {totalAbsent.toLocaleString("en-IN")}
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
  onClick={() => navigate("/admin/departments")}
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


<div className="quick-actions">

  <button onClick={() => navigate("/admin/students")}>
    <GraduationCap size={22} />
    <span>Manage Students</span>
  </button>

  <button onClick={() => navigate("/admin/teachers")}>
    <Users size={22} />
    <span>Manage Teachers</span>
  </button>

  <button onClick={() => navigate("/admin/courses")}>
    <BookOpen size={22} />
    <span>Manage Courses</span>
  </button>

  <button onClick={() => navigate("/admin/attendance")}>
    <BarChart3 size={22} />
    <span>Attendance Analytics</span>
  </button>

</div>
          </div>

        </div>


      </div>

    </Layout>
  );
}

export default AdminDashboard;