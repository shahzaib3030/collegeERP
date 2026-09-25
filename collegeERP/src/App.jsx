import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import TeacherDashboard from "./pages/TeacherDashboard";
import StudentDashboard from "./pages/StudentDashboard";
import Students from "./pages/Students";
import Teachers from "./pages/Teachers";
import Departments from "./pages/Departments";
import Courses from "./pages/Courses";
import Attendance from "./pages/Attendance";
import Performance from "./pages/Performance";
import Notifications from "./pages/Notifications";
import TeacherClasses from "./pages/TeacherClasses";
import TeacherAttendance from "./pages/TeacherAttendance";
import TeacherStudents from "./pages/TeacherStudents";
import TeacherPerformance from "./pages/TeacherPerformance";
import TeacherNotifications from "./pages/TeacherNotifications";
import StudentAttendance from "./pages/StudentAttendance";
import StudentPerformance from "./pages/StudentPerformance";
import StudentCourses from "./pages/StudentCourses";
import StudentNotifications from "./pages/StudentNotifications";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/teacher" element={<TeacherDashboard />} />
        <Route path="/student" element={<StudentDashboard />} />
        <Route path="/admin/students" element={<Students />} />
        <Route path="/admin/teachers" element={<Teachers />} />
        <Route path="/admin/departments" element={<Departments />} />
        <Route path="/admin/courses" element={<Courses />} />
        <Route path="/admin/attendance" element={<Attendance />} />
        <Route path="/admin/performance" element={<Performance />} />
        <Route path="/admin/notifications" element={<Notifications />} />
        <Route path="/teacher/classes" element={<TeacherClasses />} />
        <Route path="/teacher/attendance" element={<TeacherAttendance />} />
        <Route path="/teacher/students" element={<TeacherStudents />} />
        <Route path="/teacher/performance" element={<TeacherPerformance />} />
        <Route path="/teacher/notifications"element={<TeacherNotifications />} />
        <Route path="/student" element={<StudentDashboard />} />
        <Route path="/student/attendance" element={<StudentAttendance />} />
        <Route path="/student/performance" element={<StudentPerformance />} />
        <Route path="/student/courses" element={<StudentCourses />} />
        <Route path="/student/notifications"element={<StudentNotifications />}/>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
