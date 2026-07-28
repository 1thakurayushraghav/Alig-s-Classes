import { Routes, Route, Navigate } from "react-router-dom";

import ProtectedRoute from "../components/ProtectedRoute.jsx";

import StudentLogin from "../pages/StudentLogin.jsx";
import AdminLogin from "../pages/AdminLogin.jsx";
import SubAdminLogin from "../pages/SubAdminLogin.jsx";

import ChangePassword from "../pages/ChangePassword.jsx";
import StudentDashboard from "../pages/StudentDashboard.jsx";
import ExamPage from "../pages/ExamPage.jsx";
import AdminDashboard from "../pages/AdminDashboard.jsx";
import RoleRedirect from "../pages/RoleRedirect.jsx";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Login Pages */}
      <Route path="/login" element={<StudentLogin />} />

      <Route path="/admin/login" element={<AdminLogin />} />

      <Route path="/subadmin/login" element={<SubAdminLogin />} />

      {/* Common Protected */}
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<RoleRedirect />} />
        <Route path="/change-password" element={<ChangePassword />} />
      </Route>

      {/* Student */}
      <Route element={<ProtectedRoute roles={["student"]} />}>
        <Route path="/dashboard" element={<StudentDashboard />} />
        <Route path="/exam/:exam/:paperNumber" element={<ExamPage />} />
      </Route>

      {/* Admin + SubAdmin */}
      <Route element={<ProtectedRoute roles={["admin", "subadmin"]} />}>
        <Route path="/admin" element={<AdminDashboard />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}