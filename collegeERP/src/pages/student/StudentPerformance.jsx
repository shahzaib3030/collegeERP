import Layout from "../../components/Layout";
import {
  Award,
  TrendingUp,
  BookOpen,
  BarChart3
} from "lucide-react";

function StudentPerformance() {

  const subjects = [
    {
      id: 1,
      subject: "Database Management System",
      marks: 86,
      totalMarks: 100,
      grade: "A"
    },
    {
      id: 2,
      subject: "Web Technologies",
      marks: 80,
      totalMarks: 100,
      grade: "A"
    },
    {
      id: 3,
      subject: "Data Structures",
      marks: 92,
      totalMarks: 100,
      grade: "A+"
    },
    {
      id: 4,
      subject: "Computer Networks",
      marks: 78,
      totalMarks: 100,
      grade: "B"
    },
    {
      id: 5,
      subject: "Software Engineering",
      marks: 84,
      totalMarks: 100,
      grade: "A"
    }
  ];


  const totalMarks = subjects.reduce(
    (total, subject) =>
      total + subject.marks,
    0
  );

  const totalPossibleMarks = subjects.reduce(
    (total, subject) =>
      total + subject.totalMarks,
    0
  );

  const overallPercentage = Math.round(
    (totalMarks / totalPossibleMarks) * 100
  );

  const getPerformanceStatus = (percentage) => {

    if (percentage >= 85) {
      return "Excellent";
    }

    if (percentage >= 75) {
      return "Good";
    }

    if (percentage >= 60) {
      return "Average";
    }

    return "Needs Improvement";
  };


  return (
    <Layout role="student">

      <div className="students-page">

        {/* HEADER */}

        <div className="page-header">

          <div>
            <h1>My Performance</h1>

            <p>
              View your academic performance and grades.
            </p>
          </div>

        </div>


        {/* SUMMARY CARDS */}

        <div className="dashboard-cards">

          <div className="card">

            <Award size={25} />

            <div>
              <h3>Current CGPA</h3>
              <h2>8.2</h2>
            </div>

          </div>


          <div className="card">

            <TrendingUp size={25} />

            <div>
              <h3>Overall Percentage</h3>
              <h2>{overallPercentage}%</h2>
            </div>

          </div>


          <div className="card">

            <BookOpen size={25} />

            <div>
              <h3>Total Subjects</h3>
              <h2>{subjects.length}</h2>
            </div>

          </div>


          <div className="card">

            <BarChart3 size={25} />

            <div>
              <h3>Performance</h3>
              <h2>
                {getPerformanceStatus(
                  overallPercentage
                )}
              </h2>
            </div>

          </div>

        </div>


        {/* PERFORMANCE TABLE */}

        <div className="table-container">

          <table>

            <thead>

              <tr>
                <th>Subject</th>
                <th>Marks</th>
                <th>Percentage</th>
                <th>Grade</th>
                <th>Performance</th>
              </tr>

            </thead>


            <tbody>

              {subjects.map((subject) => {

                const percentage = Math.round(
                  (subject.marks /
                    subject.totalMarks) *
                    100
                );

                return (

                  <tr key={subject.id}>

                    <td>
                      <strong>
                        {subject.subject}
                      </strong>
                    </td>


                    <td>
                      {subject.marks} /{" "}
                      {subject.totalMarks}
                    </td>


                    <td>
                      {percentage}%
                    </td>


                    <td>

                      <span
                        className={
                          percentage >= 50
                            ? "status active-status"
                            : "status inactive-status"
                        }
                      >
                        {subject.grade}
                      </span>

                    </td>


                    <td>

                      <span
                        className={
                          percentage >= 75
                            ? "status active-status"
                            : "status inactive-status"
                        }
                      >
                        {getPerformanceStatus(
                          percentage
                        )}
                      </span>

                    </td>

                  </tr>

                );
              })}

            </tbody>

          </table>

        </div>


        {/* PERFORMANCE MESSAGE */}

        <div
          style={{
            marginTop: "20px",
            padding: "18px",
            borderRadius: "12px",
            background: "#eef2ff",
            border: "1px solid #c7d2fe"
          }}
        >

          <h3 style={{ marginTop: 0 }}>
            Academic Performance
          </h3>

          <p
            style={{
              marginBottom: 0,
              color: "#555"
            }}
          >
            Your current overall performance is{" "}
            <strong>
              {overallPercentage}%
            </strong>
            . Keep working consistently to improve
            your academic results.
          </p>

        </div>

      </div>

    </Layout>
  );
}

export default StudentPerformance;