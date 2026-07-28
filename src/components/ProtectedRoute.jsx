import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

/** Gate a route by auth + optional role list. Redirects to /login otherwise. */
export default function ProtectedRoute({ roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-primary font-semibold">
        Loading...
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  // Force password change before any protected student action, mirroring
  // the original "first login" requirement. Skip this check when we're
  // already ON /change-password, otherwise it redirects to itself forever.
  const onChangePasswordPage = location.pathname === "/change-password";
  if (user.role === "student" && user.mustChangePassword && !onChangePasswordPage) {
    return <Navigate to="/change-password" replace />;
  }

  return <Outlet />;
}
