import React from "react";

export default function QuestionPanel({
  question,
  filledCount,
  totalDropzones,
  onBack,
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
        <span className="badge badge-code">Q. {question.question_code}</span>
        {question.topic && <span className="badge badge-topic">{question.topic}</span>}
      </div>

      <p className="question-body">{question.question_text}</p>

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
    </aside>
  );
}
