import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  UserCheck,
  BookOpen,
  ClipboardCheck,
  BarChart3,
  Bell,
  Settings,
  LogOut
} from "lucide-react";

function Layout({ children, role }) {
  const location = useLocation();

  const menuItems = {
    admin: [
      { name: "Dashboard", path: "/admin", icon: LayoutDashboard },
      { name: "Students", path: "/admin/students", icon: GraduationCap },
      { name: "Teachers", path: "/admin/teachers", icon: Users },
      { name: "Departments", path: "/admin/departments", icon: BookOpen },
      { name: "Courses", path: "/admin/courses", icon: BookOpen },
      { name: "Attendance", path: "/admin/attendance", icon: ClipboardCheck },
      { name: "Performance", path: "/admin/performance", icon: BarChart3 },
      { name: "Notifications", path: "/admin/notifications", icon: Bell }
    ],

    teacher: [
      { name: "Dashboard", path: "/teacher", icon: LayoutDashboard },
      { name: "My Classes", path: "/teacher/classes", icon: BookOpen },
      { name: "Attendance", path: "/teacher/attendance", icon: ClipboardCheck },
      { name: "Students", path: "/teacher/students", icon: Users },
      { name: "Performance", path: "/teacher/performance", icon: BarChart3 },
      { name: "Notifications", path: "/teacher/notifications", icon: Bell }
    ],

    student: [
      { name: "Dashboard", path: "/student", icon: LayoutDashboard },
      { name: "Attendance", path: "/student/attendance", icon: ClipboardCheck },
      { name: "Performance", path: "/student/performance", icon: BarChart3 },
      { name: "Courses", path: "/student/courses", icon: BookOpen },
      { name: "Notifications", path: "/student/notifications", icon: Bell }
    ]
  };

  const items = menuItems[role];

  return (
    <div className="layout">

      {/* Sidebar */}
      <aside className="sidebar">

        <div className="logo">
          <GraduationCap size={28} />
          <span>College ERP</span>
        </div>

        <nav>
          {items.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.path}
                to={item.path}
                className={location.pathname === item.path ? "active" : ""}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <Link to={`/${role}/settings`}>
            <Settings size={19} />
            <span>Settings</span>
          </Link>

          <Link to="/">
            <LogOut size={19} />
            <span>Logout</span>
          </Link>
        </div>

      </aside>

      {/* Main Area */}
      <div className="main-area">

        <header className="topbar">
          <div>
            <h2>College ERP</h2>
          </div>

          <div className="profile">
            <Bell size={20} />

            <div className="avatar">
              {role.charAt(0).toUpperCase()}
            </div>

            <span>
              {role.charAt(0).toUpperCase() + role.slice(1)}
            </span>
          </div>
        </header>

        <main className="content">
          {children}
        </main>

      </div>

    </div>
  );
}

export default Layout;