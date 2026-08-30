import Layout from "../components/Layout";

function TeacherDashboard() {
  return (
    <Layout role="teacher">

      <div className="dashboard">

        <h1>Teacher Dashboard</h1>

        <p className="welcome">
          Welcome back. Here's an overview of your classes.
        </p>

        <div className="stats">

          <div className="stat-card">
            <h3>My Classes</h3>
            <p>6</p>
          </div>

          <div className="stat-card">
            <h3>Total Students</h3>
            <p>240</p>
          </div>

          <div className="stat-card">
            <h3>Average Attendance</h3>
            <p>87%</p>
          </div>

          <div className="stat-card">
            <h3>Assignments</h3>
            <p>12</p>
          </div>

        </div>

      </div>

    </Layout>
  );
}

export default TeacherDashboard;