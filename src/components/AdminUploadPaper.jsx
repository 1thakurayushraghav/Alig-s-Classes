import { useState } from "react";
import api from "../api/axiosClient";

export default function AdminUploadPaper() {
  const [file, setFile] = useState(null);
  const [exam, setExam] = useState("neet");
  const [paperNumber, setPaperNumber] = useState(1);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  const exams = [
    { key: "neet", label: "NEET 2026", papers: [1, 2, 3] },
    { key: "11th", label: "11th Entrance Exam", papers: [1, 2, 3] },
    { key: "9th", label: "9th Entrance Exam", papers: [1, 2, 3] },
    { key: "6th", label: "6th Entrance Exam", papers: [1, 2, 3] },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError("Please select a PDF file");
      return;
    }

    setLoading(true);
    setError(null);
    setMessage(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("exam", exam);
    formData.append("paperNumber", paperNumber);
    formData.append("title", title || `${exam.toUpperCase()} Mock Test ${paperNumber}`);

    try {
      const response = await api.post("/admin/upload-paper", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setMessage(response.data.message || "Paper uploaded successfully!");
      setFile(null);
      // Reset form
      document.getElementById("file-input").value = "";
    } catch (err) {
      setError(err.response?.data?.message || "Failed to upload paper");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border-2 border-primary rounded-2xl p-5 mb-8">
      <h2 className="text-primary font-semibold mb-4 flex items-center gap-2">
        <i className="fas fa-upload"></i> Upload Paper
      </h2>
      <p className="text-xs text-gray-500 mb-4">
        Upload PDF or DOCX files. The system will automatically parse questions and answer keys.
        <br />
        <span className="text-red-500">Note:</span> File must contain questions in format: "1. Question text (a) option a (b) option b (c) option c (d) option d"
        <br />
        <span className="text-red-500">Note:</span> Answer key must be present at the end in format: "1. a 2. b 3. c ..."
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Exam</label>
            <select
              value={exam}
              onChange={(e) => {
                setExam(e.target.value);
                setPaperNumber(1);
              }}
              className="w-full px-4 py-2 rounded-xl border-2 border-gray-200 outline-none focus:border-primary"
            >
              {exams.map((e) => (
                <option key={e.key} value={e.key}>
                  {e.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Paper Number</label>
            <select
              value={paperNumber}
              onChange={(e) => setPaperNumber(Number(e.target.value))}
              className="w-full px-4 py-2 rounded-xl border-2 border-gray-200 outline-none focus:border-primary"
            >
              {exams
                .find((e) => e.key === exam)
                ?.papers.map((p) => (
                  <option key={p} value={p}>
                    Mock Test {p}
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title (Optional)</label>
            <input
              type="text"
              placeholder="Custom title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2 rounded-xl border-2 border-gray-200 outline-none focus:border-primary"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">PDF/DOCX File</label>
          <input
            id="file-input"
            type="file"
            accept=".pdf,.docx"
            onChange={(e) => setFile(e.target.files[0])}
            className="w-full px-4 py-2 rounded-xl border-2 border-gray-200 outline-none focus:border-primary"
          />
          {file && (
            <p className="text-sm text-gray-500 mt-1">
              Selected: {file.name} ({Math.round(file.size / 1024)} KB)
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading || !file}
          className="w-full bg-primary text-white py-2.5 rounded-xl font-semibold hover:bg-primary-light disabled:opacity-50"
        >
          {loading ? (
            <>
              <i className="fas fa-spinner fa-spin mr-2"></i>
              Uploading...
            </>
          ) : (
            <>
              <i className="fas fa-cloud-upload-alt mr-2"></i>
              Upload Paper
            </>
          )}
        </button>

        {message && (
          <div className="bg-green-50 border border-green-500 text-green-700 rounded-xl p-3 text-sm">
            <i className="fas fa-check-circle mr-2"></i>
            {message}
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-500 text-red-700 rounded-xl p-3 text-sm">
            <i className="fas fa-exclamation-circle mr-2"></i>
            {error}
          </div>
        )}
      </form>
    </div>
  );
}