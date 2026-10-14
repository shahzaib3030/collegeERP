import Layout from "../../components/Layout";
import AttendancePage from "../../components/AttendancePage";

const students = [];

const filters = [
  {
    key: "department",
    value: "All Departments",
    options: [
      "All Departments",
      "Computer Science",
      "Information Technology",
      "Mechanical",
      "Electronics"
    ]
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
      "8th"
    ]
  },
  {
    key: "course",
    value: "Database Management System",
    options: [
      "Database Management System",
      "Data Structures",
      "Web Technologies",
      "Computer Networks"
    ]
  }
];

function Attendance() {
return ( <Layout role="admin">
<AttendancePage
role="admin"
description="Mark and manage student attendance."
initialStudents={students}
filters={filters}
extraColumns={[
{
key: "department",
heading: "Department",
value: (student) => student.department || "—"
},
{
key: "semester",
heading: "Semester",
value: (student) => student.semester || "—"
}
]}
getSaveMessage={(date, values) =>
`Attendance saved for ${date}\n${values.course}\n${values.department} - ${values.semester}`
}
getFooterLabel={(date) => `Attendance for: ${date}`}
/> </Layout>
);
}

export default Attendance;
