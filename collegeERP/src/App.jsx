import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import AdminDashboard from "./pages/admin/AdminDashboard";
import TeacherDashboard from "./pages/teacher/TeacherDashboard";
import StudentDashboard from "./pages/student/StudentDashboard";
import Students from "./pages/admin/Students";
import Teachers from "./pages/admin/Teachers";
import Departments from "./pages/admin/Departments";
import Courses from "./pages/admin/Courses";
import Attendance from "./pages/admin/Attendance";
import Performance from "./pages/admin/Performance";
import Notifications from "./pages/admin/Notifications";
import TeacherClasses from "./pages/teacher/TeacherClasses";
import TeacherAttendance from "./pages/teacher/TeacherAttendance";
import TeacherStudents from "./pages/teacher/TeacherStudents";
import TeacherPerformance from "./pages/teacher/TeacherPerformance";
import TeacherNotifications from "./pages/teacher/TeacherNotifications";
import StudentAttendance from "./pages/student/StudentAttendance";
import StudentPerformance from "./pages/student/StudentPerformance";
import StudentCourses from "./pages/student/StudentCourses";
import StudentNotifications from "./pages/student/StudentNotifications";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />

        {/* Admin pages */}
        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/students" element={<Students />} />
          <Route path="/admin/teachers" element={<Teachers />} />
          <Route path="/admin/departments" element={<Departments />} />
          <Route path="/admin/courses" element={<Courses />} />
          <Route path="/admin/attendance" element={<Attendance />} />
          <Route path="/admin/performance" element={<Performance />} />
          <Route path="/admin/notifications" element={<Notifications />} />
        </Route>

        {/* Teacher pages */}
        <Route element={<ProtectedRoute allowedRoles={["teacher"]} />}>
          <Route path="/teacher" element={<TeacherDashboard />} />
          <Route path="/teacher/classes" element={<TeacherClasses />} />
          <Route path="/teacher/attendance" element={<TeacherAttendance />} />
          <Route path="/teacher/students" element={<TeacherStudents />} />
          <Route path="/teacher/performance" element={<TeacherPerformance />} />
          <Route path="/teacher/notifications" element={<TeacherNotifications />} />
        </Route>

        {/* Student pages */}
        <Route element={<ProtectedRoute allowedRoles={["student"]} />}>
          <Route path="/student" element={<StudentDashboard />} />
          <Route path="/student/attendance" element={<StudentAttendance />} />
          <Route path="/student/performance" element={<StudentPerformance />} />
          <Route path="/student/courses" element={<StudentCourses />} />
          <Route path="/student/notifications" element={<StudentNotifications />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
