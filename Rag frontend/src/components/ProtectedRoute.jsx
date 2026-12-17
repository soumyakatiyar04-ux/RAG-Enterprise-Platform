import { Navigate, Outlet } from "react-router-dom";

function ProtectedRoute() {
  // Check Login User
  const user = localStorage.getItem("user");

  // If User Not Login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // If User Login
  return <Outlet />;
}

export default ProtectedRoute;