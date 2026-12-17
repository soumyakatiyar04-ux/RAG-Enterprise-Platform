import { Routes, Route, Navigate } from "react-router-dom";

import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import KnowledgeBases from "./pages/KnowledgeBases";
import Documents from "./pages/Documents";
import Chat from "./pages/Chat";
import ChatHistory from "./pages/ChatHistory";
import Analytics from "./pages/Analytics";
import Admin from "./pages/Admin";
import Organizations from "./pages/Organizations";
import Users from "./pages/Users";

import DashboardLayout from "./layouts/DashboardLayout";

// Get role-based default page
const getHomePage = (role) => {
  if (role === "Super Admin") return "/organizations";
  if (role === "Organization Admin") return "/dashboard";
  if (role === "Knowledge Manager") return "/documents";
  if (role === "Employee") return "/chat";
  return "/login";
};

// Check Login
function ProtectedRoute({ children }) {
  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

// Check User Role
function RoleProtectedRoute({ children, allowedRoles }) {
  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role === "Employee" && !user.organizationId && !allowedRoles.includes("ONBOARDING")) return <Navigate to="/organizations" replace />;
  if (!allowedRoles.includes(user.role) && !(allowedRoles.includes("ONBOARDING") && !user.organizationId && user.role === "Employee")) {
    return <Navigate to={getHomePage(user.role)} replace />;
  }

  return children;
}

function App() {
  return (
    <Routes>
      {/* PUBLIC ROUTES */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />

      {/* LOGIN REQUIRED FOR ALL DASHBOARD PAGES */}
      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        {/* SUPER ADMIN AND ORGANIZATION ADMIN */}
        <Route
          path="/dashboard"
          element={
            <RoleProtectedRoute allowedRoles={["Super Admin", "Organization Admin"]}>
              <Dashboard />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/organizations"
          element={
            <RoleProtectedRoute allowedRoles={["Super Admin", "Organization Admin", "ONBOARDING"]}>
              <Organizations />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/users"
          element={
            <RoleProtectedRoute allowedRoles={["Super Admin", "Organization Admin"]}>
              <Users />
            </RoleProtectedRoute>
          }
        />

        {/* ORGANIZATION ADMIN ONLY */}
        <Route
          path="/knowledge-bases"
          element={
            <RoleProtectedRoute allowedRoles={["Super Admin", "Organization Admin"]}>
              <KnowledgeBases />
            </RoleProtectedRoute>
          }
        />

        {/* ORGANIZATION ADMIN AND KNOWLEDGE MANAGER */}
        <Route
          path="/documents"
          element={
            <RoleProtectedRoute allowedRoles={["Super Admin", "Organization Admin", "Knowledge Manager"]}>
              <Documents />
            </RoleProtectedRoute>
          }
        />

        {/* ORGANIZATION USERS CAN CHAT AND SEARCH */}
        <Route
          path="/chat"
          element={
            <RoleProtectedRoute allowedRoles={["Organization Admin", "Knowledge Manager", "Employee"]}>
              <Chat />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/chat-history"
          element={
            <RoleProtectedRoute allowedRoles={["Organization Admin", "Knowledge Manager", "Employee"]}>
              <ChatHistory />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/analytics"
          element={
            <RoleProtectedRoute allowedRoles={["Super Admin", "Organization Admin"]}>
              <Analytics />
            </RoleProtectedRoute>
          }
        />

        <Route path="/admin" element={<RoleProtectedRoute allowedRoles={["Super Admin", "Organization Admin"]}><Admin /></RoleProtectedRoute>} />

        {/* ALL LOGGED-IN ROLES */}
        <Route
          path="/profile"
          element={
            <RoleProtectedRoute allowedRoles={["Super Admin", "Organization Admin", "Knowledge Manager", "Employee"]}>
              <Profile />
            </RoleProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;