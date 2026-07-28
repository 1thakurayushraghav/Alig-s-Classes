import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

/** Sends a logged-in user to the right home screen for their role. */
export default function RoleRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === "student") return <Navigate to="/dashboard" replace />;
  return <Navigate to="/admin" replace />;
}
