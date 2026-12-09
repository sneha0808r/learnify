import React from "react";
import { renderMarkdownText } from "../utils/renderMarkdownText";

export default function QuestionPanel({
  question,
  seqNum,
  filledCount,
  totalDropzones,
  onBack,
  onNext,
}) {
  const pct = totalDropzones > 0 ? Math.round((filledCount / totalDropzones) * 100) : 0;

  return (
    <aside className="panel-card">
      <div className="panel-heading">
        <span>Question</span>
        {onBack && (
          <button type="button" className="btn" onClick={onBack}>
            All Questions
          </button>
        )}
      </div>

      <div className="q-meta">
        <span className="badge badge-code">
          Q. {question.question_code?.startsWith("ENG-")
            ? question.question_code.replace(/^ENG-Q(\d+[a-z]?)-(.+)$/, "$1($2)")
            : question.question_code?.startsWith("MATH-")
            ? question.question_code.replace(/^MATH-Q(\d+[a-z]?)-(.+)$/, "$1($2)").replace(/\(iii([ab])\)/, "(iii) $1").replace(/^MATH-Q/, "")
            : question.question_code?.startsWith("SCI10-")
            ? question.question_code.replace(/^SCI10-Q(\d+[a-z]?)-(.+)$/, "$1($2)").replace(/^SCI10-Q/, "")
            : seqNum ?? question.question_number}
        </span>
        {question.topic && <span className="badge badge-topic">{question.topic}</span>}
      </div>

      {renderMarkdownText(question.question_text)}
      {question.question_code?.startsWith("MATH-Q36") && (
        <div style={{ marginTop: "0.75rem", padding: "0.5rem", background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px", textAlign: "center" }}>
          <img src="/images/q36_diagram.png" alt="Subscribers vs Subscription Fee" style={{ width: "100%", height: "auto", borderRadius: "4px" }} />
        </div>
      )}
      {question.question_code?.startsWith("MATH-Q37") && (
        <div style={{ marginTop: "0.75rem", padding: "0.5rem", background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px", textAlign: "center" }}>
          <img src="/images/q37_diagram.png" alt="Lucky Ticket Online Jackpot" style={{ width: "100%", height: "auto", borderRadius: "4px" }} />
        </div>
      )}
      {question.question_code?.startsWith("MATH-Q38") && (
        <div style={{ marginTop: "0.75rem", padding: "0.5rem", background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px", textAlign: "center" }}>
          <img src="/images/q38_diagram.png" alt="Roundabout Diagram" style={{ width: "100%", height: "auto", borderRadius: "4px" }} />
        </div>
      )}

      <div className="progress-box">
        <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 600 }}>
          <span>Cells Completed</span>
          <span>
            {filledCount} / {totalDropzones}
          </span>
        </div>
        <div className="progress-bar-track">
          <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="tip-box">
        <strong>How to answer:</strong> Drag an option from the right panel into a dashed
        cell in the table, or click an option and then click a target cell.
      </div>
      {onNext && (
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "0.9rem" }}>
          <button type="button" className="btn btn-primary" onClick={onNext}>
            Next →
          </button>
        </div>
      )}
    </aside>
  );
}
