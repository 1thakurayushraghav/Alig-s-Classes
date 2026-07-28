import { useEffect, useRef, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axiosClient.js";
import { useAuth } from "../context/AuthContext.jsx";
import { downloadAttemptPdf } from "../utils/pdfExport.js";
import Logo from "../components/Logo.jsx";

const MAX_TAB_SWITCHES = 2;

export default function ExamPage() {
  const { exam, paperNumber } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [paper, setPaper] = useState(null);
  const [config, setConfig] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [startedAt] = useState(new Date().toISOString());
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);

  // ---- timer ----
  const [secondsLeft, setSecondsLeft] = useState(0);
  const timerRef = useRef(null);

  // ---- tab-switch detection ----
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  const [warning, setWarning] = useState("");
  const isSubmittedRef = useRef(false); // avoids stale closures inside listeners/timers

  useEffect(() => {
    api
      .get(`/papers/${exam}/${paperNumber}`)
      .then((res) => {
        setPaper(res.data.paper);
        setConfig(res.data.config);
        setAnswers(new Array(res.data.paper.questions.length).fill(null));
        setSecondsLeft(res.data.config.timeMinutes * 60);
      })
      .catch((err) => setError(err.response?.data?.message || "Could not load paper."));
  }, [exam, paperNumber]);

  const submit = useCallback(
    async (auto = false) => {
      if (isSubmittedRef.current || !paper) return;
      isSubmittedRef.current = true;
      clearInterval(timerRef.current);

      try {
        const { data } = await api.post("/attempts", {
          paperId: paper.id,
          answers,
          startedAt,
          tabSwitchCount,
          autoSubmitted: auto,
        });
        setResult(data);
      } catch (err) {
        isSubmittedRef.current = false; // let them retry if submission itself failed
        setError(err.response?.data?.message || "Submission failed.");
      }
    },
    [paper, answers, startedAt, tabSwitchCount]
  );

  // Countdown timer — auto-submits at 00:00:00, same as the original build.
  useEffect(() => {
    if (!config || isSubmittedRef.current) return;
    timerRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          submit(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [config, submit]);

  // Tab-switch detection — 2 warnings then auto-submit, matching the original.
  useEffect(() => {
    function handleVisibility() {
      if (document.hidden && !isSubmittedRef.current) {
        setTabSwitchCount((prev) => {
          const next = prev + 1;
          if (next >= MAX_TAB_SWITCHES) {
            setWarning(`🚫 You switched tabs ${next} times. Auto-submitting your paper now.`);
            setTimeout(() => submit(true), 800);
          } else {
            setWarning(
              `⚠️ Warning: Switching tabs is not allowed. This is your ${next === 1 ? "1st" : "2nd"} warning. ` +
                `${MAX_TAB_SWITCHES - next} more switch and your paper will be auto-submitted.`
            );
          }
          return next;
        });
      }
    }
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, [submit]);

  useEffect(() => {
    if (!warning) return;
    const t = setTimeout(() => setWarning(""), 5000);
    return () => clearTimeout(t);
  }, [warning]);

  const selectOption = (qIdx, optIdx) => {
    if (isSubmittedRef.current) return;
    setAnswers((prev) => {
      const next = [...prev];
      next[qIdx] = optIdx;
      return next;
    });
  };

  const handleDownloadPdf = async () => {
    if (!result) return;
    setDownloading(true);
    try {
      await downloadAttemptPdf({
        examConfig: config,
        paper,
        attempt: result.attempt,
        review: result.review,
        student: user,
      });
    } finally {
      setDownloading(false);
    }
  };

  const formatTime = (secs) => {
    const h = String(Math.floor(secs / 3600)).padStart(2, "0");
    const m = String(Math.floor((secs % 3600) / 60)).padStart(2, "0");
    const s = String(secs % 60).padStart(2, "0");
    return `${h}:${m}:${s}`;
  };

  if (error) return <div className="p-6 text-red-600">{error}</div>;
  if (!paper || !config) return <div className="p-6 text-primary">Loading paper...</div>;

  const answeredCount = answers.filter((a) => a !== null).length;

  return (
    <div className="min-h-screen pb-10">
      {/* Sticky timer bar — logo + countdown + live stats, matches original .sticky-timer */}
      {!result && (
        <div className="sticky top-0 z-50 bg-primary text-white px-4 sm:px-6 py-2.5 flex justify-between items-center flex-wrap gap-2 shadow-lg">
          <div className="flex items-center gap-3">
            <Logo size={36} />
            <span className="font-bold text-gold text-sm hidden sm:inline">Alig's Classes</span>
          </div>
          <div className="flex items-center gap-3 bg-white/15 px-4 py-1 rounded-full font-bold tabular-nums">
            <i className="fas fa-hourglass-half text-gold"></i>
            {formatTime(secondsLeft)}
          </div>
          <div className="flex gap-2 text-sm">
            <span className="bg-white/10 px-3 py-1 rounded-full">
              {answeredCount}/{paper.questions.length}
            </span>
          </div>
        </div>
      )}

      <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-xl font-bold text-primary mb-1">{paper.title}</h1>
        <p className="text-sm text-gray-500 mb-4">
          {config.questionCount} Q · {Math.round(config.timeMinutes / 60)} hrs ·{" "}
          {config.subjects.join(" · ")}
        </p>

        {warning && (
          <div className="bg-yellow-50 border-l-4 border-yellow-500 text-yellow-800 rounded-lg px-4 py-2.5 mb-4 text-sm font-medium">
            <i className="fas fa-exclamation-triangle mr-2"></i>
            {warning}
          </div>
        )}

        {result ? (
          <div className="bg-gradient-to-br from-primary to-primary-dark text-white rounded-2xl p-6 text-center mb-6">
            <div className="text-lg opacity-90">Score</div>
            <div className="text-4xl font-bold my-1">{result.attempt.score}</div>
            <div className="flex justify-center gap-4 text-sm mt-2 flex-wrap">
              <span className="bg-white/15 px-3 py-1 rounded-full">Correct: {result.attempt.correctCount}</span>
              <span className="bg-white/15 px-3 py-1 rounded-full">Incorrect: {result.attempt.incorrectCount}</span>
              <span className="bg-white/15 px-3 py-1 rounded-full">Unattempted: {result.attempt.unattemptedCount}</span>
            </div>
            <div className="flex justify-center gap-3 mt-5 flex-wrap">
              <button
                onClick={handleDownloadPdf}
                disabled={downloading}
                className="bg-white text-primary px-5 py-2 rounded-full font-semibold disabled:opacity-60"
              >
                <i className="fas fa-file-pdf mr-2"></i>
                {downloading ? "Preparing PDF..." : "Download PDF"}
              </button>
              <button
                onClick={() => navigate("/dashboard")}
                className="bg-white/10 border border-white/40 text-white px-5 py-2 rounded-full font-semibold"
              >
                Back to dashboard
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {paper.questions.map((q, qIdx) => (
                <div
                  key={q.order}
                  className="bg-white border border-gray-200 rounded-2xl p-4 border-l-4 border-l-primary"
                >
                  <div className="text-xs font-semibold text-white bg-primary inline-block px-3 py-0.5 rounded-full mb-2">
                    Q{q.order} · {q.subject}
                  </div>
                  <div className="mb-3 text-[#142d47]">{q.text}</div>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {q.options.map((opt, optIdx) => (
                      <button
                        key={optIdx}
                        onClick={() => selectOption(qIdx, optIdx)}
                        className={`text-left px-4 py-2 rounded-full border-2 text-sm transition ${
                          answers[qIdx] === optIdx
                            ? "bg-green-100 border-primary"
                            : "bg-[#f6faff] border-transparent hover:border-primary"
                        }`}
                      >
                        {String.fromCharCode(97 + optIdx)}) {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => submit(false)}
              className="mt-6 w-full py-3 rounded-full bg-primary text-white font-semibold hover:bg-primary-light"
            >
              Submit Paper
            </button>
          </>
        )}
      </div>
    </div>
  );
}
