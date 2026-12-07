
import { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import AttendancePage from "../../components/AttendancePage";

const filters = [
  {
    key: "department",
    value: "All Departments",
    options: [
      "All Departments",
      "Computer Science",
      "Information Technology",
      "Mechanical",
      "Electronics",
    ],
  },
  {
    key: "semester",
    value: "All Semesters",
    options: [
      "All Semesters",
      "1st",
      "2nd",
      "3rd",
      "4th",
      "5th",
      "6th",
      "7th",
      "8th",
    ],
  },
  {
    key: "course",
    value: "Database Management System",
    options: [
      "Database Management System",
      "Data Structures",
      "Web Technologies",
      "Computer Networks",
    ],
  },
];

function getSemesterLabel(semester) {
  if (!semester) return "—";

  const labels = [
    "1st",
    "2nd",
    "3rd",
    "4th",
    "5th",
    "6th",
    "7th",
    "8th",
  ];

  const number = Number(semester);

  return Number.isInteger(number) && number >= 1 && number <= 8
    ? labels[number - 1]
    : semester;
}

function getDepartmentName(department) {
  const departments = {
    CSE: "Computer Science",
    IT: "Information Technology",
    ME: "Mechanical",
    ECE: "Electronics",
  };

  return departments[department] || department || "—";
}

function Attendance() {
  const [students, setStudents] = useState([]);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const token = sessionStorage.getItem("token");

        const response = await fetch(`${import.meta.env.VITE_API_URL}/students`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch students (${response.status})`);
        }

        const data = await response.json();
        const studentList = Array.isArray(data) ? data : data.students || [];

        const formattedStudents = studentList.map((student) => ({
          ...student,
          id: student.studentId || student.id || student._id,
          department: getDepartmentName(student.department),
          semester: getSemesterLabel(student.semester),
        }));

        setStudents(formattedStudents);
      } catch (error) {
        console.error("Error fetching students:", error);
      }
    };

    fetchStudents();
  }, []);

  return (
    <Layout role="admin">
      <AttendancePage
        role="admin"
        description="Mark and manage student attendance."
        initialStudents={students}
        filters={filters}
        extraColumns={[
          {
            key: "department",
            heading: "Department",
            value: (student) => student.department || "—",
          },
          {
            key: "semester",
            heading: "Semester",
            value: (student) => student.semester || "—",
          },
        ]}
        getSaveMessage={(date, values) =>
          `Attendance saved for ${date}\n${values.course}\n${values.department} - ${values.semester}`
        }
        getFooterLabel={(date) => `Attendance for: ${date}`}
      />
    </Layout>
  );
}

export default Attendance;
