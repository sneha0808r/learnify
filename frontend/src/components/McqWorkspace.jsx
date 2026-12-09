import React, { useState } from "react";
import { CheckCircle2, RotateCcw, AlertCircle, Eye, EyeOff } from "lucide-react";
import { renderMarkdownText, renderMathText } from "../utils/renderMarkdownText";

export default function McqWorkspace({
  question,
  seqNum,
  selectedChoices,
  submitResult,
  submitting,
  onSelectChoice,
  onReset,
  onSubmit,
  onBack,
  onNext,
}) {
  const [showSolution, setShowSolution] = useState(false);
  const [solutionData, setSolutionData] = useState(null);

  const handleToggleSolution = async () => {
    if (!showSolution && !solutionData && question?.id) {
      try {
        const res = await fetch(`/api/questions/${question.id}/solution`);
        if (res.ok) {
          setSolutionData(await res.json());
        }
      } catch {
        // ignore fetch errors
      }
    }
    setShowSolution((prev) => !prev);
  };

  const feedbackByItemId = {};
  if (submitResult?.mcq_feedback) {
    for (const fb of submitResult.mcq_feedback) {
      feedbackByItemId[fb.mcq_item_id] = fb;
    }
  }

  const promptTable = question.question_data?.prompt_table;

  return (
    <div
      className="mcq-workspace-grid"
      style={{ display: "grid", gridTemplateColumns: "320px 1fr 320px", gap: "1rem", alignItems: "start" }}
    >
      {/* Left Panel: Question / Case Study */}
      <aside className="panel-card">
        <div className="panel-heading">
          <span>{question.question_type === "case_mcq" ? "Case Study" : "Question"}</span>
          <button type="button" className="btn" onClick={onBack}>
            All Questions
          </button>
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
          {question.question_data?.marks && (
            <span className="badge badge-topic">{question.question_data.marks} Mark(s)</span>
          )}
        </div>

        {renderMarkdownText(question.question_text)}
        {onNext && (
          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "1rem" }}>
            <button type="button" className="btn btn-primary" onClick={onNext}>
              Next →
            </button>
          </div>
        )}

        {promptTable && (
          <div className="journal-table-wrap" style={{ marginTop: "0.75rem" }}>
            <table className="journal-table">
              <thead>
                <tr>
                  {promptTable.headers.map((h, i) => (
                    <th key={i}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {promptTable.rows.map((r, rIdx) => (
                  <tr key={rIdx}>
                    {r.map((cell, cIdx) => (
                      <td key={cIdx}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </aside>

      {/* Right / Center Panel: Clickable MCQ Options */}
      <section className="panel-card">
        <div className="panel-heading">
          <span>Select the Correct Option{question.mcq_items.length > 1 ? "s" : ""}</span>
        </div>

        <div className="mcq-items-list">
          {question.mcq_items.map((item) => {
            const selectedId = selectedChoices[item.id];
            const fb = feedbackByItemId[item.id] || null;

            return (
              <div key={item.id} className="mcq-item-block">
                {(item.item_label || item.prompt_text) && (
                  <div className="mcq-item-prompt">
                    {item.item_label && <strong>{item.item_label} </strong>}
                    <span>{renderMathText(item.prompt_text)}</span>
                  </div>
                )}

                <div className="mcq-choices-grid">
                  {item.choices.map((choice) => {
                    const isSelected = selectedId === choice.id;
                    let stateClass = "";
                    if (fb) {
                      if (choice.id === fb.correct_choice_id) {
                        stateClass = "mcq-choice-correct";
                      } else if (isSelected && !fb.is_correct) {
                        stateClass = "mcq-choice-wrong";
                      }
                    } else if (isSelected) {
                      stateClass = "mcq-choice-selected";
                    }

                    return (
                      <button
                        key={choice.id}
                        type="button"
                        className={`mcq-choice-card ${stateClass}`}
                        onClick={() => onSelectChoice(item.id, choice.id)}
                      >
                        <span className="mcq-choice-label">{choice.choice_label}</span>
                        <span className="mcq-choice-text">{renderMathText(choice.choice_text)}</span>
                      </button>
                    );
                  })}
                </div>

                {fb && fb.explanation && (
                  <div className="mcq-explanation">
                    <strong>Explanation:</strong> {renderMathText(fb.explanation)}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="table-actions">
          <button type="button" className="btn" onClick={onReset}>
            <RotateCcw size={16} />
            Reset
          </button>

          <button
            type="button"
            className="btn"
            onClick={handleToggleSolution}
          >
            {showSolution ? <EyeOff size={16} /> : <Eye size={16} />}
            {showSolution ? "Hide Answer" : "View Answer"}
          </button>

          <button
            type="button"
            className="btn btn-primary"
            onClick={onSubmit}
            disabled={submitting}
          >
            <CheckCircle2 size={16} />
            {submitting ? "Checking..." : "Check Answer"}
          </button>
        </div>

        {showSolution && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(15, 23, 42, 0.55)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 1000,
              padding: "1rem",
            }}
            onClick={() => setShowSolution(false)}
          >
            <div
              style={{
                background: "#ffffff",
                borderRadius: "12px",
                maxWidth: "640px",
                width: "100%",
                maxHeight: "85vh",
                overflowY: "auto",
                padding: "1.25rem 1.5rem",
                boxShadow: "0 20px 50px rgba(0, 0, 0, 0.25)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
                <strong style={{ fontSize: "1.05rem" }}>Official Marking Scheme Solution</strong>
                <button type="button" className="btn" onClick={() => setShowSolution(false)}>
                  Close Solution
                </button>
              </div>
              {solutionData?.mcq_solutions?.length > 0 ? (
                solutionData.mcq_solutions.map((sol, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: "0.6rem 0.8rem",
                      background: "#f0fdf4",
                      border: "1px solid #bbf7d0",
                      borderRadius: "8px",
                      marginBottom: "0.5rem",
                      fontWeight: 500,
                    }}
                  >
                    {sol.item_label ? `${sol.item_label} ` : ""}
                    ({sol.choice_label}) {renderMathText(sol.choice_text)}
                  </div>
                ))
              ) : (
                <div>Loading...</div>
              )}
              {(solutionData?.marking_scheme_raw || question.question_data?.marking_scheme_raw) && (
                <pre style={{ margin: "0.5rem 0 0", whiteSpace: "pre-wrap", fontSize: "0.88rem", background: "#f8fafc", padding: "0.75rem", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                  {solutionData?.marking_scheme_raw || question.question_data.marking_scheme_raw}
                </pre>
              )}
            </div>
          </div>
        )}

        {submitResult && (
          <div className={`result-banner ${submitResult.is_correct ? "pass" : "partial"}`}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
              {submitResult.is_correct ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
              {submitResult.is_correct
                ? "Correct! Well done."
                : "Some answers need review. Check the highlighted options."}
            </span>
            <span>
              Score: {submitResult.score} / {submitResult.max_score}
            </span>
          </div>
        )}

        </section>

        <section className="panel-card">
          <div className="panel-heading">
            <span>Distractor Trap Analysis</span>
          </div>
          {!submitResult ? (
            <div style={{ fontSize: "0.85rem", color: "#64748b", padding: "0.5rem 0" }}>
              Select your answer and click <strong>Check Answer</strong> to unlock option-by-option trap analysis.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
              {(question.mcq_items || []).map((item) => {
                const fb = feedbackByItemId[item.id];
                const userChoiceId = selectedChoices[item.id];
                return (item.choices || []).map((ch) => {
                  const isCorrect = fb?.correct_choice_id === ch.id;
                  const isUserPick = userChoiceId === ch.id;
                  const bg = isCorrect ? "#f0fdf4" : isUserPick ? "#fef2f2" : "#fffbeb";
                  const border = isCorrect ? "#86efac" : isUserPick ? "#fca5a5" : "#fde68a";
                  const tag = isCorrect
                    ? `Option (${ch.choice_label}) — CORRECT`
                    : isUserPick
                    ? `Option (${ch.choice_label}) — YOUR PICK (WRONG)`
                    : `Option (${ch.choice_label}) — TRAP`;
                  const t = (question.topic || "").toLowerCase();
                  let topicTrap = `Common trap (${ch.choice_text}): double-check the formula, sign, or values in the question.`;
                  if (t.includes("ratio") && !t.includes("accounting ratio")) {
                    topicTrap = `Partnership Ratio Trap: Common error of inverting Old − New vs New − Old shares or omitting the remaining partner share in "${ch.choice_text}".`;
                  } else if (t.includes("goodwill") || t.includes("retirement") || t.includes("admission") || t.includes("death") || t.includes("psr")) {
                    topicTrap = `Partnership Adjustment Trap: Common error of misapplying sacrificing/gaining ratio or total firm's goodwill vs partner's share in "${ch.choice_text}".`;
                  } else if (t.includes("debenture") || t.includes("share")) {
                    topicTrap = `Shares & Debentures Trap: Confusing face value vs issue price, or miscalculating discount/premium/forfeiture in "${ch.choice_text}".`;
                  } else if (t.includes("dissolution")) {
                    topicTrap = `Dissolution Trap: Confusing Realisation A/c vs Partner's Capital/Loan A/c or net vs gross settlement in "${ch.choice_text}".`;
                  } else if (t.includes("cash flow")) {
                    topicTrap = `Cash Flow Trap: Misclassifying Operating, Investing, or Financing activity, or ignoring non-cash adjustments in "${ch.choice_text}".`;
                  } else if (t.includes("accounting ratio")) {
                    topicTrap = `Ratio Analysis Trap: Mixing up numerator/denominator or current vs quick/non-current items in "${ch.choice_text}".`;
                  }
                  const desc =
                    ch.explanation ||
                    (isCorrect
                      ? `Correct: Accurately computes the result. Correct Option: (${ch.choice_label}) ${ch.choice_text} [1 Mark].`
                      : topicTrap);

                  return (
                    <div
                      key={ch.id}
                      style={{
                        padding: "0.65rem 0.85rem",
                        borderRadius: "8px",
                        background: bg,
                        border: `1px solid ${border}`,
                        fontSize: "0.84rem",
                      }}
                    >
                      <div style={{ fontWeight: 700, marginBottom: "0.2rem", color: "#0f172a" }}>{tag}</div>
                      <div style={{ color: "#334155" }}>{desc}</div>
                    </div>
                  );
                });
              })}
            </div>
          )}
        </section>
    </div>
  );
}
