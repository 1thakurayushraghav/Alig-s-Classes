import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import api from "../api/axiosClient.js";
import { useAuth } from "../context/AuthContext.jsx";
import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";
import StudentReportModal from "../components/StudentReportModal.jsx";
import AdminUploadPaper from "../components/AdminUploadPaper.jsx"; // Import the new component

const PAGE_SIZE = 10;

export default function AdminDashboard() {
  const { user, logout } = useAuth();

  const [leaderboard, setLeaderboard] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: PAGE_SIZE, total: 0, totalPages: 1 });
  const [loadingBoard, setLoadingBoard] = useState(true);

  const [examConfigs, setExamConfigs] = useState([]);
  const [activeAttemptId, setActiveAttemptId] = useState(null);

  const [form, setForm] = useState({ name: "", exam: "neet", batch: "" });
  const [createdCreds, setCreatedCreds] = useState(null);
  const [error, setError] = useState("");

  const [staffForm, setStaffForm] = useState({ name: "", loginId: "", role: "subadmin" });
  const [staffCreds, setStaffCreds] = useState(null);
  const [staffError, setStaffError] = useState("");

  const [exporting, setExporting] = useState(false);

  const loadLeaderboard = useCallback((page = 1) => {
    setLoadingBoard(true);
    api
      .get("/leaderboard", { params: { page, limit: PAGE_SIZE } })
      .then((res) => {
        setLeaderboard(res.data.leaderboard);
        setPagination(res.data.pagination);
      })
      .finally(() => setLoadingBoard(false));
  }, []);

  useEffect(() => {
    loadLeaderboard(1);
    api.get("/exams").then((res) => setExamConfigs(res.data.exams));
  }, [loadLeaderboard]);

  const handleCreateStudent = async (e) => {
    e.preventDefault();
    setError("");
    setCreatedCreds(null);
    try {
      const { data } = await api.post("/students", form);
      setCreatedCreds(data.credentials);
      setForm({ name: "", exam: "neet", batch: "" });
    } catch (err) {
      setError(err.response?.data?.message || "Could not create student.");
    }
  };

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    setStaffError("");
    setStaffCreds(null);
    try {
      const { data } = await api.post("/staff", staffForm);
      setStaffCreds(data.credentials);
      setStaffForm({ name: "", loginId: "", role: "subadmin" });
    } catch (err) {
      setStaffError(err.response?.data?.message || "Could not create staff account.");
    }
  };

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const res = await api.get("/leaderboard/export.csv", { responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `aligs_classes_data_${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert("Could not export CSV.");
    } finally {
      setExporting(false);
    }
  };

  const goToPage = (p) => {
    if (p < 1 || p > pagination.totalPages || p === pagination.page) return;
    loadLeaderboard(p);
  };

  const pageNumbers = () => {
    const { page, totalPages } = pagination;
    const pages = new Set([1, totalPages, page, page - 1, page + 1]);
    const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
    const withGaps = [];
    sorted.forEach((p, i) => {
      if (i > 0 && p - sorted[i - 1] > 1) withGaps.push("...");
      withGaps.push(p);
    });
    return withGaps;
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-6">
      <Header title="Admin Panel" />

      <div className="flex justify-between items-center bg-surface border-l-4 border-primary rounded-xl px-5 py-3 mb-6">
        <div className="font-medium text-[#1c3d6b]">
          <i className="fas fa-user-shield mr-2 text-primary"></i>
          {user?.name} <span className="ml-3 bg-primary text-white text-xs px-3 py-1 rounded-full">{user?.role}</span>
        </div>
        <div className="flex gap-2">
          <Link
            to="/change-password"
            className="bg-white border border-primary text-primary px-4 py-1.5 rounded-full text-sm hover:bg-primary hover:text-white transition"
          >
            <i className="fas fa-key mr-1"></i> Change Password
          </Link>
          <button onClick={logout} className="bg-primary text-white px-4 py-1.5 rounded-full text-sm hover:bg-primary-light">
            Logout
          </button>
        </div>
      </div>

      {/* Admin Upload Component */}
      {user?.role === "admin" && <AdminUploadPaper />}

      {user?.role === "admin" && (
        <div className="bg-white border-2 border-primary rounded-2xl p-5 mb-8">
          <h2 className="text-primary font-semibold mb-4 flex items-center gap-2">
            <i className="fas fa-user-shield"></i> Create Sub-Admin / Admin
          </h2>
          <p className="text-xs text-gray-500 mb-3">
            Only Admins can create staff accounts. Sub-Admins cannot create other Sub-Admins.
          </p>
          <form onSubmit={handleCreateStaff} className="grid sm:grid-cols-3 gap-3">
            <input
              required
              placeholder="Full name"
              value={staffForm.name}
              onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
              className="px-4 py-2 rounded-xl border-2 border-gray-200 outline-none focus:border-primary"
            />
            <input
              required
              placeholder="Login ID / username"
              value={staffForm.loginId}
              onChange={(e) => setStaffForm({ ...staffForm, loginId: e.target.value })}
              className="px-4 py-2 rounded-xl border-2 border-gray-200 outline-none focus:border-primary"
            />
            <select
              value={staffForm.role}
              onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}
              className="px-4 py-2 rounded-xl border-2 border-gray-200 outline-none focus:border-primary"
            >
              <option value="subadmin">Sub-Admin</option>
              <option value="admin">Admin</option>
            </select>
            <button
              type="submit"
              className="sm:col-span-3 bg-primary text-white py-2.5 rounded-xl font-semibold hover:bg-primary-light"
            >
              Generate Login ID &amp; Temporary Password
            </button>
          </form>

          {staffError && <p className="text-red-600 text-sm mt-3">{staffError}</p>}
          {staffCreds && (
            <div className="mt-4 bg-green-50 border border-primary rounded-xl p-4 text-sm">
              <p className="font-semibold text-primary mb-1">Staff account created — share these once:</p>
              <p>Login ID: <span className="font-mono">{staffCreds.loginId}</span></p>
              <p>Temporary password: <span className="font-mono">{staffCreds.tempPassword}</span></p>
              <p className="text-xs text-gray-500 mt-1">They'll be forced to change this on first login.</p>
            </div>
          )}
        </div>
      )}

      <div className="bg-white border-2 border-primary rounded-2xl p-5 mb-8">
        <h2 className="text-primary font-semibold mb-4 flex items-center gap-2">
          <i className="fas fa-user-plus"></i> Create Student
        </h2>
        <form onSubmit={handleCreateStudent} className="grid sm:grid-cols-3 gap-3">
          <input
            required
            placeholder="Full name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="px-4 py-2 rounded-xl border-2 border-gray-200 outline-none focus:border-primary"
          />
          <select
            value={form.exam}
            onChange={(e) => setForm({ ...form, exam: e.target.value })}
            className="px-4 py-2 rounded-xl border-2 border-gray-200 outline-none focus:border-primary"
          >
            <option value="neet">NEET 2026</option>
            <option value="11th">11th Entrance Exam</option>
            <option value="9th">9th Entrance Exam</option>
            <option value="6th">6th Entrance Exam</option>
          </select>
          <input
            required
            placeholder="Batch"
            value={form.batch}
            onChange={(e) => setForm({ ...form, batch: e.target.value })}
            className="px-4 py-2 rounded-xl border-2 border-gray-200 outline-none focus:border-primary"
          />
          <button
            type="submit"
            className="sm:col-span-3 bg-primary text-white py-2.5 rounded-xl font-semibold hover:bg-primary-light"
          >
            Generate Student ID, Roll Number &amp; Password
          </button>
        </form>

        {error && <p className="text-red-600 text-sm mt-3">{error}</p>}
        {createdCreds && (
          <div className="mt-4 bg-green-50 border border-primary rounded-xl p-4 text-sm">
            <p className="font-semibold text-primary mb-1">Student created — share these once:</p>
            <p>Login ID: <span className="font-mono">{createdCreds.loginId}</span></p>
            <p>Temporary password: <span className="font-mono">{createdCreds.tempPassword}</span></p>
          </div>
        )}
      </div>

      <div className="flex justify-between items-center mb-3 flex-wrap gap-2">
        <h2 className="text-lg font-semibold text-primary">
          Leaderboard <span className="text-sm font-normal text-gray-500">({pagination.total} submissions)</span>
        </h2>
        <button
          onClick={handleExportCsv}
          disabled={exporting}
          className="bg-primary text-white px-4 py-1.5 rounded-full text-sm hover:bg-primary-light disabled:opacity-60"
        >
          <i className="fas fa-file-csv mr-1"></i> {exporting ? "Exporting..." : "Export CSV"}
        </button>
      </div>

      <div className="overflow-x-auto bg-white rounded-2xl border border-gray-200 shadow-sm">
        <table className="min-w-full text-sm whitespace-nowrap">
          <thead className="bg-primary text-white">
            <tr>
              <th className="p-3 text-left">Rank</th>
              <th className="p-3 text-left">Student Name</th>
              <th className="p-3 text-left">Paper</th>
              <th className="p-3 text-center">Correct</th>
              <th className="p-3 text-center">Incorrect</th>
              <th className="p-3 text-center">Unattempted</th>
              <th className="p-3 text-center">Score</th>
              <th className="p-3 text-center">Physics %</th>
              <th className="p-3 text-center">Chemistry %</th>
              <th className="p-3 text-center">Biology %</th>
              <th className="p-3 text-center">Action</th>
            </tr>
          </thead>
          <tbody>
            {loadingBoard && (
              <tr><td colSpan={11} className="p-4 text-center text-gray-500">Loading...</td></tr>
            )}
            {!loadingBoard && leaderboard.length === 0 && (
              <tr><td colSpan={11} className="p-4 text-center text-gray-500">No submissions yet.</td></tr>
            )}
            {!loadingBoard && leaderboard.map((row) => (
              <tr
                key={row.attemptId}
                className="border-t hover:bg-gray-50 transition"
              >
                <td className="p-3 font-semibold">
                  #{row.rank}
                </td>
                <td className="p-3 font-medium">
                  {row.studentName}
                </td>
                <td className="p-3">
                  {row.paperTitle}
                </td>
                <td className="p-3 text-center text-green-600 font-semibold">
                  {row.correctCount}
                </td>
                <td className="p-3 text-center text-red-500 font-semibold">
                  {row.incorrectCount}
                </td>
                <td className="p-3 text-center">
                  {row.unattemptedCount}
                </td>
                <td className="p-3 text-center font-bold text-primary">
                  {row.score}
                </td>
                <td className="p-3 text-center">
                  <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs font-semibold">
                    {row.physicsPercentage}%
                  </span>
                </td>
                <td className="p-3 text-center">
                  <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-semibold">
                    {row.chemistryPercentage}%
                  </span>
                </td>
                <td className="p-3 text-center">
                  <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded-full text-xs font-semibold">
                    {row.biologyPercentage}%
                  </span>
                </td>
                <td className="p-3 text-center">
                  <button
                    onClick={() => setActiveAttemptId(row.attemptId)}
                    className="bg-[#2E8B57] hover:bg-primary text-white px-4 py-1 rounded-full text-xs font-semibold transition"
                  >
                    <i className="fas fa-eye mr-1"></i>
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pagination.totalPages > 1 && (
        <div className="flex justify-center items-center gap-1.5 mt-4 flex-wrap">
          <button
            onClick={() => goToPage(pagination.page - 1)}
            disabled={pagination.page === 1}
            className="px-3 py-1.5 rounded-full border border-gray-200 text-sm disabled:opacity-40 hover:border-primary"
          >
            <i className="fas fa-chevron-left"></i>
          </button>
          {pageNumbers().map((p, i) =>
            p === "..." ? (
              <span key={`gap-${i}`} className="px-2 text-gray-400 text-sm">
                ...
              </span>
            ) : (
              <button
                key={p}
                onClick={() => goToPage(p)}
                className={`w-8 h-8 rounded-full text-sm font-semibold transition ${p === pagination.page ? "bg-primary text-white" : "bg-white border border-gray-200 hover:border-primary"
                  }`}
              >
                {p}
              </button>
            )
          )}
          <button
            onClick={() => goToPage(pagination.page + 1)}
            disabled={pagination.page === pagination.totalPages}
            className="px-3 py-1.5 rounded-full border border-gray-200 text-sm disabled:opacity-40 hover:border-primary"
          >
            <i className="fas fa-chevron-right"></i>
          </button>
        </div>
      )}

      {activeAttemptId && (
        <StudentReportModal
          attemptId={activeAttemptId}
          examConfigs={examConfigs}
          onClose={() => setActiveAttemptId(null)}
        />
      )}

      <Footer />
    </div>
  );
}