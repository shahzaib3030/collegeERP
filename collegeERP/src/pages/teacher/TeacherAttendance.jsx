import Layout from "../../components/Layout";
import AttendancePage from "../../components/AttendancePage";

const students = [
  { id: "STU001", name: "Rahul Sharma", present: true },
  { id: "STU002", name: "Aman Kumar", present: true },
  { id: "STU003", name: "Priya Singh", present: false },
  { id: "STU004", name: "Arjun Mehta", present: true },
  { id: "STU005", name: "Simran Kaur", present: false },
  { id: "STU006", name: "Rohit Sharma", present: true }
];

const filters = [
  {
    key: "course",
    value: "Database Management System",
    options: ["Database Management System", "Web Technologies", "Data Structures", "Computer Networks", "Software Engineering"]
  }
];

function TeacherAttendance() {
  return (
    <Layout role="teacher">
      <AttendancePage
        role="teacher"
        description="Mark attendance for your assigned classes."
        initialStudents={students}
        filters={filters}
        getSaveMessage={(date, values) => `Attendance saved for ${date}\n${values.course}`}
        getFooterLabel={(_, values) => `Course: ${values.course}`}
      />
    </Layout>
  );
}

export default TeacherAttendance;
