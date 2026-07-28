import { useEffect, useState } from "react";
import api from "../api/axiosClient.js";
import { downloadAttemptPdf } from "../utils/pdfExport.js";

/**
 * Per-student answer-review panel, opened from a leaderboard row's
 * "View Report" button. Mirrors the original .student-detail-view /
 * .answer-grid (correct/wrong/unattempted colour coding).
 */
export default function StudentReportModal({ attemptId, examConfigs, onClose }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setData(null);
    setError("");
    api
      .get(`/attempts/${attemptId}/review`)
      .then((res) => {
        if (!cancelled) setData(res.data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.response?.data?.message || "Could not load report.");
      });
    return () => {
      cancelled = true;
    };
  }, [attemptId]);

  const handleDownload = async () => {
    if (!data) return;
    const config = examConfigs.find((e) => e.key === data.attempt.exam);
    if (!config) return;
    setDownloading(true);
    try {
      await downloadAttemptPdf({
        examConfig: config,
        paper: data.attempt.paper,
        attempt: data.attempt,
        review: data.review,
        student: data.attempt.student,
      });
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-[100] flex items-start justify-center overflow-y-auto p-4 sm:p-8">
      <div className="bg-white rounded-2xl border-2 border-primary max-w-3xl w-full my-4">
        <div className="flex justify-between items-center border-b border-gray-200 px-5 py-4">
          <h3 className="text-primary font-semibold flex items-center gap-2">
            <i className="fas fa-clipboard-list"></i>
            {data ? `${data.attempt.student?.name} — ${data.attempt.paper?.title}` : "Loading report..."}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-xl leading-none">
            &times;
          </button>
        </div>

        <div className="p-5">
          {error && <p className="text-red-600 text-sm">{error}</p>}

          {data && (
            <>
              <div className="flex gap-3 flex-wrap bg-surface rounded-xl px-4 py-3 mb-4 text-sm">
                <span><strong>Score:</strong> {data.attempt.score}</span>
                <span><strong>Correct:</strong> {data.attempt.correctCount}</span>
                <span><strong>Incorrect:</strong> {data.attempt.incorrectCount}</span>
                <span><strong>Unattempted:</strong> {data.attempt.unattemptedCount}</span>
              </div>

              <div className="grid sm:grid-cols-2 gap-3 max-h-[55vh] overflow-y-auto pr-1">
                {data.review.map((q) => {
                  const isUnattempted = q.selected === null || q.selected === undefined;
                  const isCorrect = !isUnattempted && q.selected === q.correctIndex;
                  const borderClass = isUnattempted
                    ? "border-l-gray-400 bg-gray-50"
                    : isCorrect
                    ? "border-l-green-600 bg-green-50"
                    : "border-l-red-500 bg-red-50";
                  const statusLabel = isUnattempted ? "⏭️ Unattempted" : isCorrect ? "✅ Correct" : "❌ Wrong";

                  return (
                    <div key={q.order} className={`rounded-xl px-4 py-3 border-l-4 text-sm ${borderClass}`}>
                      <div className="font-semibold text-[#1c3d6b] mb-1">
                        Q{q.order}: {q.text.length > 60 ? `${q.text.slice(0, 60)}...` : q.text}
                      </div>
                      <div className="text-gray-600">
                        Your answer: {isUnattempted ? "Not attempted" : q.options[q.selected]}
                      </div>
                      <div className="text-primary-dark">Correct answer: {q.options[q.correctIndex]}</div>
                      <div className="font-semibold mt-1">{statusLabel}</div>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-end gap-3 mt-5">
                <button
                  onClick={handleDownload}
                  disabled={downloading}
                  className="bg-primary text-white px-5 py-2 rounded-full font-semibold hover:bg-primary-light disabled:opacity-60"
                >
                  <i className="fas fa-file-pdf mr-2"></i>
                  {downloading ? "Preparing PDF..." : "Download PDF"}
                </button>
                <button
                  onClick={onClose}
                  className="bg-white border border-primary text-primary px-5 py-2 rounded-full font-semibold hover:bg-surface"
                >
                  Close
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
