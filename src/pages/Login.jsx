import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Logo from "../components/Logo.jsx";

export default function Login({ role = "student" }) {
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSubmitting(true);

    try {
      const user = await login(loginId.trim(), password);

      if (user.role !== role) {
        setError(
          `This account belongs to ${user.role}. Please use the correct login page.`
        );
        return;
      }

      if (role === "student") {
        navigate("/dashboard");
      } else {
        navigate("/admin");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Invalid credentials. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const title =
    role === "student"
      ? "Student Login"
      : role === "admin"
      ? "Administrator Login"
      : "Sub Administrator Login";

  return (
    <div className="min-h-screen flex items-center justify-center p-5">
      <div className="w-full max-w-md bg-white rounded-card shadow-card border-t-[6px] border-primary p-8 text-center">
        <div className="w-28 h-28 mx-auto mb-4 rounded-full flex items-center justify-center overflow-hidden">
          <Logo size={112} />
        </div>

        <h1 className="text-2xl font-bold text-primary">
          Alig's Classes
        </h1>

        <p className="text-primary-dark font-semibold">
          Mock Test Platform
        </p>

        <h2 className="text-xl font-bold mt-5 mb-6 text-[#1c3d6b]">
          {title}
        </h2>

        <form onSubmit={handleSubmit} className="text-left space-y-4">
          <div>
            <label className="block font-semibold text-sm text-[#1c3d6b] mb-1">
              <i className="fas fa-id-card mr-1"></i>
              Login ID
            </label>

            <input
              type="text"
              required
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              placeholder={
                role === "student"
                  ? "Enter Student Login ID"
                  : "Enter Username"
              }
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div>
            <label className="block font-semibold text-sm text-[#1c3d6b] mb-1">
              <i className="fas fa-lock mr-1"></i>
              Password
            </label>

            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter Password"
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary-light transition disabled:opacity-60"
          >
            <i className="fas fa-sign-in-alt mr-2"></i>
            {submitting ? "Signing in..." : "Login"}
          </button>

          {error && (
            <p className="text-red-600 text-sm text-center">
              {error}
            </p>
          )}
        </form>

        {role === "student" && (
          <p className="mt-4 text-xs text-gray-500">
            Students don't self-register. Contact your coaching institute for
            credentials.
          </p>
        )}
      </div>
    </div>
  );
}