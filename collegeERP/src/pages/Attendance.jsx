import Layout from "../components/Layout";
import AttendancePage from "../components/AttendancePage";

const students = [
  { id: "STU001", name: "Rahul Sharma", present: true },
  { id: "STU002", name: "Aman Kumar", present: true },
  { id: "STU003", name: "Priya Singh", present: false },
  { id: "STU004", name: "Arjun Mehta", present: true },
  { id: "STU005", name: "Simran Kaur", present: false }
];

const filters = [
  {
    key: "department",
    value: "Computer Science",
    options: ["Computer Science", "Information Technology", "Mechanical", "Electronics"]
  },
  { key: "semester", value: "5th", options: ["1st", "3rd", "5th", "7th"] },
  {
    key: "course",
    value: "Database Management System",
    options: ["Database Management System", "Data Structures", "Web Technologies", "Computer Networks"]
  }
];

function Attendance() {
  return (
    <Layout role="admin">
      <AttendancePage
        role="admin"
        description="Mark and manage student attendance."
        initialStudents={students}
        filters={filters}
        extraColumns={[
          { key: "department", heading: "Department", value: (values) => values.department },
          { key: "semester", heading: "Semester", value: (values) => values.semester }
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
