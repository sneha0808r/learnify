import React from "react";
import { CheckCircle2, RotateCcw, AlertCircle } from "lucide-react";
import DropCell from "./DropCell";

export default function AnswerTable({
  question,
  optionById,
  placedAnswers,
  feedbackByCellId,
  selectedOptionId,
  submitResult,
  submitting,
  onCellClick,
  onClearCell,
  onReset,
  onSubmit,
}) {
  const getColClass = (index) => {
    if (index === 0) return "col-date";
    if (index === 1) return "col-particulars";
    if (index === 2) return "col-lf";
    return "col-amount";
  };

  return (
    <section className="panel-card">
      <div className="panel-heading">
        <span>Answer Sheet</span>
      </div>

      <div className="table-header-titles">
        <h2>{question.table_title}</h2>
        {question.table_subtitle && <p>{question.table_subtitle}</p>}
      </div>

      <div className="journal-table-wrap">
        <table className="journal-table">
          <thead>
            <tr>
              {question.table_headers.map((header, idx) => (
                <th key={idx} className={getColClass(idx)}>
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {question.rows.map((row, rowIdx) => {
              const prevRow = rowIdx > 0 ? question.rows[rowIdx - 1] : null;
              const isNewEntryGroup =
                prevRow && prevRow.entry_group !== row.entry_group;

              const rowClasses = [
                row.row_type === "credit" ? "row-credit" : "",
                row.row_type === "narration" ? "journal-row-narration" : "",
                isNewEntryGroup ? "journal-row-group-start" : "",
              ]
                .filter(Boolean)
                .join(" ");

              return (
                <tr key={row.id} className={rowClasses}>
                  {row.cells.map((cell) => {
                    const placedOptionId = placedAnswers[cell.id];
                    const placedOption = placedOptionId
                      ? optionById[placedOptionId]
                      : null;
                    const fb = feedbackByCellId[cell.id] || null;

                    return (
                      <td key={cell.id} className={getColClass(cell.col_index)}>
                        <div className={cell.col_index === 1 ? "particulars-inner" : ""}>
                          {cell.cell_mode === "dropzone" && (
                            <DropCell
                              cell={cell}
                              placedOption={placedOption}
                              feedback={fb}
                              hasSelectedOption={Boolean(selectedOptionId)}
                              onCellClick={onCellClick}
                              onClearCell={onClearCell}
                            />
                          )}

                          {cell.cell_mode === "static" && (
                            <span
                              className={
                                row.row_type === "narration" ? "static-narration" : ""
                              }
                            >
                              {cell.static_text}
                            </span>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="table-actions">
        <button type="button" className="btn" onClick={onReset}>
          <RotateCcw size={16} />
          Reset Table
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

      {submitResult && (
        <div className={`result-banner ${submitResult.is_correct ? "pass" : "partial"}`}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
            {submitResult.is_correct ? (
              <CheckCircle2 size={18} />
            ) : (
              <AlertCircle size={18} />
            )}
            {submitResult.is_correct
              ? "Excellent! All journal entries are completely correct."
              : "Review the highlighted cells and try adjusting your entries."}
          </span>
          <span>
            Score: {submitResult.score} / {submitResult.max_score}
          </span>
        </div>
      )}
    </section>
  );
}
