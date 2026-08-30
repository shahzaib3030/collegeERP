import Layout from "../components/Layout";

function StudentDashboard() {
  return (
    <Layout role="student">

      <div className="dashboard">

        <h1>Student Dashboard</h1>

        <p className="welcome">
          Welcome back. Here's your academic overview.
        </p>

        <div className="stats">

          <div className="stat-card">
            <h3>Attendance</h3>
            <p>85%</p>
          </div>

          <div className="stat-card">
            <h3>CGPA</h3>
            <p>8.2</p>
          </div>

          <div className="stat-card">
            <h3>Assignments</h3>
            <p>8</p>
          </div>

          <div className="stat-card">
            <h3>Notifications</h3>
            <p>3</p>
          </div>

        </div>

      </div>

    </Layout>
  );
}

export default StudentDashboard;