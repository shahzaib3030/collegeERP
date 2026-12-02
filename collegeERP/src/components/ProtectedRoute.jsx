
import { Navigate, Outlet } from "react-router-dom";

function ProtectedRoute({ allowedRoles }) {
  const token = sessionStorage.getItem("token");
  const savedUser = sessionStorage.getItem("user");

  if (!token || !savedUser) {
    return <Navigate to="/" replace />;
  }

  try {
    const user = JSON.parse(savedUser);

    if (!user.role || !allowedRoles.includes(user.role)) {
      return <Navigate to="/" replace />;
    }

    return <Outlet />;
  } catch {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    return <Navigate to="/" replace />;
  }
}

export default ProtectedRoute;
