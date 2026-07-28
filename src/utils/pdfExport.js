import { jsPDF } from "jspdf";

/**
 * Loads /assets/logo.jpg (if present) as a base64 data URL so it can be
 * embedded in the PDF. Resolves to null (not rejects) if missing/broken,
 * so the PDF still generates with a text fallback — same spirit as the
 * original build's try/catch around doc.addImage(...).
 */
function loadLogoAsDataUrl() {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);
        resolve(canvas.toDataURL("image/jpeg"));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = "/assets/logo.jpg";
  });
}

// Strip characters jsPDF's default font can't render cleanly (same cleanup
// list as the original downloadPDF()).
function toPrintable(value) {
  return String(value ?? "")
    .replace(/°/g, " deg ")
    .replace(/×/g, "x")
    .replace(/→/g, "->")
    .replace(/₀/g, "0")
    .replace(/₁/g, "1")
    .replace(/₂/g, "2")
    .replace(/₃/g, "3")
    .replace(/₄/g, "4")
    .replace(/₅/g, "5")
    .replace(/₆/g, "6")
    .replace(/₇/g, "7")
    .replace(/₈/g, "8")
    .replace(/₉/g, "9");
}

/**
 * Builds and downloads the branded question-paper-with-answers PDF.
 *
 * @param {object} params
 * @param {object} params.examConfig  { label, marking }
 * @param {object} params.paper       { title, paperNumber }
 * @param {object} params.attempt     { score, correctCount, incorrectCount, unattemptedCount }
 * @param {Array}  params.review      [{ order, subject, text, options, selected, correctIndex }]
 * @param {object} params.student     { name }
 */
export async function downloadAttemptPdf({ examConfig, paper, attempt, review, student }) {
  const doc = new jsPDF("p", "mm", "a4");
  const pageWidth = doc.internal.pageSize.width;
  const pageHeight = doc.internal.pageSize.height;

  const logoDataUrl = await loadLogoAsDataUrl();
  if (logoDataUrl) {
    try {
      doc.addImage(logoDataUrl, "JPEG", 15, 8, 24, 24);
    } catch {
      /* fall through to text-only header below */
    }
  }

  doc.setFontSize(20);
  doc.setTextColor(26, 107, 60);
  doc.text("Alig's Classes", logoDataUrl ? 45 : 15, 20);

  doc.setFontSize(14);
  doc.setTextColor(0, 0, 0);
  doc.text(`${examConfig.label} - ${paper.title}`, logoDataUrl ? 45 : 15, 28);

  doc.setLineWidth(0.5);
  doc.line(15, 35, pageWidth - 15, 35);

  doc.setFontSize(11);
  doc.setTextColor(50, 50, 50);
  doc.text(`Student: ${student.name}`, 15, 45);
  doc.text(`Paper: ${paper.title}`, 15, 52);
  doc.text(`Date: ${new Date().toLocaleString()}`, 15, 59);
  doc.text(
    `Score: ${attempt.score}  (Correct: ${attempt.correctCount} x ${examConfig.marking.correct}, ` +
      `Incorrect: ${attempt.incorrectCount} x ${examConfig.marking.incorrect}, Unattempted: ${attempt.unattemptedCount})`,
    15,
    66
  );

  doc.setFontSize(13);
  doc.setTextColor(26, 107, 60);
  doc.text("Question Paper with Answers", 15, 78);

  let y = 85;
  const optLetters = ["(a)", "(b)", "(c)", "(d)"];

  review.forEach((q, idx) => {
    if (y > pageHeight - 35) {
      doc.addPage();
      y = 20;
    }

    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    const qText = `${idx + 1}. [${q.subject}] ${toPrintable(q.text)}`;
    const split = doc.splitTextToSize(qText, pageWidth - 30);
    doc.text(split, 15, y);
    y += split.length * 5 + 3;

    q.options.forEach((opt, optIdx) => {
      if (y > pageHeight - 15) {
        doc.addPage();
        y = 20;
      }
      let line = `${optLetters[optIdx]} ${toPrintable(opt)}`;
      if (q.selected === optIdx) line = "SELECTED " + line;
      if (optIdx === q.correctIndex) line += " - CORRECT";

      doc.setFontSize(9);
      doc.setTextColor(0, 0, 0);
      doc.text(line, 20, y);
      y += 5;
    });

    let status = "SKIPPED";
    let color = [100, 100, 100];
    if (q.selected !== null && q.selected !== undefined) {
      if (q.selected === q.correctIndex) {
        status = "CORRECT";
        color = [40, 167, 69];
      } else {
        status = "WRONG";
        color = [220, 53, 69];
      }
    }
    doc.setTextColor(...color);
    doc.setFontSize(9);
    doc.text(status, 20, y);
    y += 6;
    doc.setTextColor(0, 0, 0);

    if (idx < review.length - 1) {
      doc.setDrawColor(200, 200, 200);
      doc.setLineWidth(0.2);
      doc.line(15, y, pageWidth - 15, y);
      y += 4;
    }
  });

  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(`Alig's Classes - ${examConfig.label} - Page ${i} of ${pageCount}`, 15, pageHeight - 8);
  }

  doc.save(`Aligs_Classes_${examConfig.label}_${student.name}_${paper.title}.pdf`.replace(/\s+/g, "_"));
}
