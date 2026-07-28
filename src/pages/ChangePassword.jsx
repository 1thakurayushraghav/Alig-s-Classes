import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axiosClient.js";
import { useAuth } from "../context/AuthContext.jsx";
import Logo from "../components/Logo.jsx";

/**
 * Used two ways:
 * 1. Forced — ProtectedRoute redirects a student here when mustChangePassword
 *    is true and they cannot leave until they set a new password.
 * 2. Voluntary — Admin/SubAdmin/Student can navigate here anytime from their
 *    dashboard ("Change Password" link) to rotate their own password.
 */
export default function ChangePassword() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();

  const isForced = user?.mustChangePassword;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await api.post("/auth/change-password", { currentPassword, newPassword });
      await refreshUser();
      if (isForced) {
        navigate("/"); // forced flow: send them straight into their dashboard
      } else {
        setSuccess(true); // voluntary flow: let them see confirmation, stay on page
      }
    } catch (err) {
      setError(err.response?.data?.message || "Could not change password.");
    } finally {
      setSubmitting(false);
    }
  };

  const goToDashboard = () => {
    if (user?.role === "student") navigate("/dashboard");
    else navigate("/admin");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-5">
      <div className="w-full max-w-md bg-white rounded-card shadow-card border-t-[6px] border-primary p-8">
        <div className="w-16 h-16 mx-auto mb-3 flex items-center justify-center">
          <Logo size={64} />
        </div>

        <h1 className="text-xl font-bold text-primary mb-1 text-center">
          {isForced ? "Set a new password" : "Change your password"}
        </h1>
        <p className="text-sm text-gray-500 mb-6 text-center">
          {isForced
            ? "This is required before you can attempt any exam."
            : `Signed in as ${user?.name} (${user?.role}).`}
        </p>

        {success && !isForced ? (
          <div className="text-center">
            <div className="bg-green-50 border border-primary rounded-xl p-4 text-sm text-primary-dark mb-4">
              <i className="fas fa-check-circle mr-1"></i> Password changed successfully.
            </div>
            <button
              onClick={goToDashboard}
              className="w-full py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary-light transition"
            >
              Back to dashboard
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="password"
              required
              placeholder={isForced ? "Current (temporary) password" : "Current password"}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-primary"
            />
            <input
              type="password"
              required
              minLength={8}
              placeholder="New password (min 8 chars, incl. a number)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-primary"
            />
            <input
              type="password"
              required
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-primary"
            />

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary-light transition disabled:opacity-60"
            >
              {submitting ? "Saving..." : "Change password"}
            </button>

            {error && <p className="text-red-600 text-sm text-center">{error}</p>}
          </form>
        )}

        {!success && (
          <button
            onClick={isForced ? logout : goToDashboard}
            className="mt-4 text-xs text-gray-400 hover:text-gray-600 w-full text-center"
          >
            {isForced ? "Log out instead" : "Cancel, back to dashboard"}
          </button>
        )}
      </div>
    </div>
  );
}
