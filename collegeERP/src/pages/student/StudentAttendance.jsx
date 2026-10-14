import Layout from "../../components/Layout";
import {
  ClipboardCheck,
  CheckCircle,
  XCircle
} from "lucide-react";

function StudentAttendance() {

  const subjects = [
    {
      id: 1,
      subject: "Database Management System",
      attended: 18,
      total: 20
    },
    {
      id: 2,
      subject: "Web Technologies",
      attended: 16,
      total: 20
    },
    {
      id: 3,
      subject: "Data Structures",
      attended: 17,
      total: 20
    },
    {
      id: 4,
      subject: "Computer Networks",
      attended: 14,
      total: 18
    },
    {
      id: 5,
      subject: "Software Engineering",
      attended: 17,
      total: 20
    }
  ];

  const totalAttended = subjects.reduce(
    (total, subject) =>
      total + subject.attended,
    0
  );

  const totalClasses = subjects.reduce(
    (total, subject) =>
      total + subject.total,
    0
  );

  const overallPercentage = Math.round(
    (totalAttended / totalClasses) * 100
  );

  return (
    <Layout role="student">

      <div className="students-page">

        {/* HEADER */}

        <div className="page-header">

          <div>
            <h1>My Attendance</h1>

            <p>
              View your attendance for all subjects.
            </p>
          </div>

        </div>


        {/* SUMMARY CARDS */}

        <div className="dashboard-cards">

          <div className="card">

            <ClipboardCheck size={25} />

            <div>
              <h3>Total Classes</h3>
              <h2>{totalClasses}</h2>
            </div>

          </div>


          <div className="card">

            <CheckCircle size={25} />

            <div>
              <h3>Classes Attended</h3>
              <h2>{totalAttended}</h2>
            </div>

          </div>


          <div className="card">

            <XCircle size={25} />

            <div>
              <h3>Classes Missed</h3>
              <h2>
                {totalClasses - totalAttended}
              </h2>
            </div>

          </div>


          <div className="card">

            <ClipboardCheck size={25} />

            <div>
              <h3>Overall Attendance</h3>
              <h2>{overallPercentage}%</h2>
            </div>

          </div>

        </div>


        {/* SUBJECT TABLE */}

        <div className="table-container">

          <table>

            <thead>

              <tr>
                <th>Subject</th>
                <th>Attended</th>
                <th>Total Classes</th>
                <th>Missed</th>
                <th>Percentage</th>
                <th>Status</th>
              </tr>

            </thead>


            <tbody>

              {subjects.map((subject) => {

                const percentage = Math.round(
                  (subject.attended / subject.total) * 100
                );

                const missed =
                  subject.total - subject.attended;

                return (

                  <tr key={subject.id}>

                    <td>
                      <strong>
                        {subject.subject}
                      </strong>
                    </td>

                    <td>
                      {subject.attended}
                    </td>

                    <td>
                      {subject.total}
                    </td>

                    <td>
                      {missed}
                    </td>

                    <td>
                      <strong>
                        {percentage}%
                      </strong>
                    </td>

                    <td>

                      <span
                        className={
                          percentage >= 75
                            ? "status active-status"
                            : "status inactive-status"
                        }
                      >
                        {percentage >= 75
                          ? "Good"
                          : "Low"}
                      </span>

                    </td>

                  </tr>

                );
              })}

            </tbody>

          </table>

        </div>


        {/* NOTE */}

        <div
          style={{
            marginTop: "20px",
            background: "#fff7ed",
            border: "1px solid #fed7aa",
            borderRadius: "12px",
            padding: "16px"
          }}
        >
          <strong>Attendance Reminder</strong>

          <p
            style={{
              margin: "6px 0 0",
              color: "#666"
            }}
          >
            Maintain at least 75% attendance to avoid
            attendance shortage.
          </p>

        </div>

      </div>

    </Layout>
  );
}

export default StudentAttendance;