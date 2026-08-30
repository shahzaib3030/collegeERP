import Layout from "../components/Layout";
import {
  Users,
  GraduationCap,
  Building2,
  BookOpen,
  TrendingUp,
  UserCheck,
  UserX,
  Clock
} from "lucide-react";

function AdminDashboard() {
  return (
    <Layout role="admin">

      <div className="dashboard">

        {/* Header */}
        <div className="dashboard-header">
          <div>
            <h1>Dashboard</h1>
            <p>Here's an overview of your college today.</p>
          </div>

          <div className="date-box">
            Sunday, 30 August 2026
          </div>
        </div>


        {/* Statistics */}
        <div className="stats">

          <div className="stat-card">
            <div className="stat-icon">
              <GraduationCap size={22} />
            </div>

            <div>
              <span>Total Students</span>
              <h2>1,250</h2>
              <small>+8% from last month</small>
            </div>
          </div>


          <div className="stat-card">
            <div className="stat-icon">
              <Users size={22} />
            </div>

            <div>
              <span>Total Teachers</span>
              <h2>85</h2>
              <small>+3 new this month</small>
            </div>
          </div>


          <div className="stat-card">
            <div className="stat-icon">
              <Building2 size={22} />
            </div>

            <div>
              <span>Departments</span>
              <h2>12</h2>
              <small>All departments active</small>
            </div>
          </div>


          <div className="stat-card">
            <div className="stat-icon">
              <BookOpen size={22} />
            </div>

            <div>
              <span>Total Courses</span>
              <h2>48</h2>
              <small>Across all departments</small>
            </div>
          </div>

        </div>


        {/* Middle Section */}
        <div className="dashboard-grid">

          {/* Attendance */}
          <div className="dashboard-panel">

            <div className="panel-header">
              <div>
                <h3>Today's Attendance</h3>
                <p>Overall student attendance</p>
              </div>

              <TrendingUp size={20} />
            </div>

            <div className="attendance-number">
              <strong>87%</strong>
              <span>Average Attendance</span>
            </div>

            <div className="attendance-bar">
              <div className="attendance-fill"></div>
            </div>

            <div className="attendance-details">

              <div>
                <UserCheck size={18} />
                <span>Present</span>
                <strong>1,087</strong>
              </div>

              <div>
                <UserX size={18} />
                <span>Absent</span>
                <strong>163</strong>
              </div>

            </div>

          </div>


          {/* Recent Activity */}
          <div className="dashboard-panel">

            <div className="panel-header">
              <div>
                <h3>Recent Activity</h3>
                <p>Latest system activities</p>
              </div>
            </div>

            <div className="activity-list">

              <div className="activity">
                <div className="activity-icon">
                  <GraduationCap size={18} />
                </div>

                <div>
                  <strong>New student registered</strong>
                  <p>Rahul Sharma joined CSE</p>
                </div>

                <span>10 min ago</span>
              </div>


              <div className="activity">
                <div className="activity-icon">
                  <UserCheck size={18} />
                </div>

                <div>
                  <strong>Attendance completed</strong>
                  <p>Computer Networks - CSE 5th Sem</p>
                </div>

                <span>35 min ago</span>
              </div>


              <div className="activity">
                <div className="activity-icon">
                  <BookOpen size={18} />
                </div>

                <div>
                  <strong>New course added</strong>
                  <p>Artificial Intelligence</p>
                </div>

                <span>1 hr ago</span>
              </div>

            </div>

          </div>

        </div>


        {/* Bottom Section */}
        <div className="dashboard-grid">

          {/* Department Overview */}
          <div className="dashboard-panel">

            <div className="panel-header">
              <div>
                <h3>Department Overview</h3>
                <p>Students by department</p>
              </div>
            </div>

            <div className="department-list">

              <div className="department">
                <span>Computer Science</span>
                <strong>420</strong>
              </div>

              <div className="department">
                <span>Information Technology</span>
                <strong>310</strong>
              </div>

              <div className="department">
                <span>Electronics</span>
                <strong>280</strong>
              </div>

              <div className="department">
                <span>Mechanical</span>
                <strong>240</strong>
              </div>

            </div>

          </div>


          {/* Notifications */}
          <div className="dashboard-panel">

            <div className="panel-header">
              <div>
                <h3>Upcoming</h3>
                <p>Important events and notices</p>
              </div>

              <Clock size={20} />
            </div>

            <div className="upcoming">

              <div>
                <strong>Mid Semester Exams</strong>
                <span>Starts 10 September</span>
              </div>

              <div>
                <strong>Assignment Submission</strong>
                <span>Deadline 5 September</span>
              </div>

              <div>
                <strong>Faculty Meeting</strong>
                <span>2 September • 11:00 AM</span>
              </div>

            </div>

          </div>

        </div>

      </div>

    </Layout>
  );
}

export default AdminDashboard;