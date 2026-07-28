import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axiosClient.js";
import { useAuth } from "../context/AuthContext.jsx";
import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";

export default function StudentDashboard() {
  const { user, logout } = useAuth();
  const [exams, setExams] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [availablePapers, setAvailablePapers] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [examsRes, attemptsRes, papersRes] = await Promise.all([
          api.get("/exams"),
          api.get("/attempts/me"),
          api.get("/papers")
        ]);
        
        setExams(examsRes.data.exams);
        setAttempts(attemptsRes.data.attempts);
        setAvailablePapers(papersRes.data.papers || {});
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  // Check if a paper has been attempted
  const isPaperAttempted = (examKey, paperNumber) => {
    return attempts.some((a) => a.exam === examKey && a.paperNumber === paperNumber);
  };

  // Check if a paper is available (uploaded and active)
  const isPaperAvailable = (examKey, paperNumber) => {
    return availablePapers[examKey]?.some(p => p.paperNumber === paperNumber && p.isActive) || false;
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto p-6">
        <Header title="Mock Test Platform" />
        <div className="text-center py-10">
          <i className="fas fa-spinner fa-spin text-primary text-3xl"></i>
          <p className="mt-2 text-gray-500">Loading...</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-6">
      <Header title="Mock Test Platform" />

      <div className="flex justify-between items-center bg-surface border-l-4 border-primary rounded-xl px-5 py-3 mb-6">
        <div className="font-medium text-[#1c3d6b]">
          <i className="fas fa-user-circle mr-2 text-primary"></i>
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

      <h2 className="text-lg font-semibold text-primary mb-3">Available Tests</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        {exams.map((exam) => {
          // Get available paper numbers for this exam
          const availablePaperNumbers = availablePapers[exam.key]?.map(p => p.paperNumber) || [];
          
          // If no papers available for this exam, show a message
          if (availablePaperNumbers.length === 0) {
            return (
              <div key={exam.key} className="bg-white border-2 border-gray-200 rounded-2xl p-5 opacity-60">
                <div className="font-semibold text-[#1c3d6b] mb-1">{exam.label}</div>
                <div className="text-sm text-gray-500 mb-3">
                  {exam.questionCount} Q · {Math.round(exam.timeMinutes / 60)} hrs
                </div>
                <div className="text-sm text-gray-400 italic">
                  No papers available yet
                </div>
              </div>
            );
          }

          return (
            <div key={exam.key} className="bg-white border-2 border-gray-200 rounded-2xl p-5">
              <div className="font-semibold text-[#1c3d6b] mb-1">{exam.label}</div>
              <div className="text-sm text-gray-500 mb-3">
                {exam.questionCount} Q · {Math.round(exam.timeMinutes / 60)} hrs
              </div>
              <div className="flex gap-2 flex-wrap">
                {exam.papers
                  .filter((p) => isPaperAvailable(exam.key, p))
                  .map((p) => {
                    const done = isPaperAttempted(exam.key, p);
                    return (
                      <Link
                        key={p}
                        to={`/exam/${exam.key}/${p}`}
                        className={`text-sm px-3 py-1.5 rounded-full transition ${
                          done 
                            ? "bg-green-100 text-primary-dark border border-primary" 
                            : "bg-primary text-white hover:bg-primary-light"
                        }`}
                      >
                        {done && <i className="fas fa-check-circle mr-1"></i>}
                        Mock Test {p}
                      </Link>
                    );
                  })}
              </div>
            </div>
          );
        })}
      </div>

      <h2 className="text-lg font-semibold text-primary mb-3">Your attempts</h2>
      <div className="bg-white rounded-2xl border border-gray-200 divide-y">
        {attempts.length === 0 && <p className="p-4 text-sm text-gray-500">No attempts yet.</p>}
        {attempts.map((a) => (
          <div key={a._id} className="flex justify-between p-4 text-sm">
            <span>{a.paper?.title}</span>
            <span className="font-semibold text-primary">Score: {a.score}</span>
          </div>
        ))}
      </div>

      <Footer />
    </div>
  );
}