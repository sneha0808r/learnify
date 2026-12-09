import React, { useState } from "react";
import { renderMathText } from "../utils/renderMarkdownText";
import { CheckCircle2, RotateCcw, AlertCircle, Eye, EyeOff } from "lucide-react";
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
  const [showSolution, setShowSolution] = useState(false);
  const [solutionData, setSolutionData] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editTables, setEditTables] = useState([]);
  const [savingTables, setSavingTables] = useState(false);

  const handleToggleSolution = async () => {
    if (!showSolution && !solutionData && question?.id) {
      try {
        const res = await fetch(`/api/questions/${question.id}/solution`);
        if (res.ok) {
          const data = await res.json();
          setSolutionData(data);
          setEditTables(JSON.parse(JSON.stringify(data.table_solutions || [])));
        }
      } catch {
        // ignore fetch errors
      }
    }
    setEditMode(false);
    setShowSolution((prev) => !prev);
  };

  const handleSaveEditedTables = async () => {
    if (!question?.id) return;
    setSavingTables(true);
    try {
      const token = localStorage.getItem("learnify_token");
      const res = await fetch(`/api/questions/${question.id}/tables`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ tables: editTables }),
      });
      if (res.ok) {
        window.location.reload();
      }
    } finally {
      setSavingTables(false);
    }
  };

  const getColClass = (index, headers) => {
    const header = (headers[index] || "").toLowerCase();
    if (header.includes("date") || header === "step" || header === "part") return "col-date";
    if (header.includes("l.f")) return "col-lf";
    if (header.includes("amount") || header.includes("(₹)") || header.includes("(%)")) {
      return "col-amount";
    }
    if (header.includes("particular")) return "col-particulars";
    return "";
  };

  return (
    <section className="panel-card">
      <div className="panel-heading">
        <span>Answer Sheet</span>
      </div>

      {question.question_data?.layout === "theory" ? (
        <div style={{ padding: "0.75rem 0" }}>
          <textarea
            rows={8}
            placeholder="Write your answer here, then click View Answer to compare with the Official Marking Scheme..."
            style={{
              width: "100%",
              padding: "0.85rem",
              borderRadius: "10px",
              border: "1px solid #cbd5e1",
              fontSize: "0.92rem",
              lineHeight: 1.5,
              resize: "vertical",
            }}
          />
        </div>
      ) : question.question_data?.layout === "article" ? (
        question.tables.map((tbl, tblIdx) => {
          const rows = tbl.rows || [];
          const getDrop = (rIdx) => {
            const cells = [...(rows[rIdx]?.cells || [])].sort((a, b) => a.col_index - b.col_index);
            const cell = cells[1];
            if (!cell) return null;
            return (
              <DropCell
                cell={cell}
                placedOption={placedAnswers[cell.id] ? optionById[placedAnswers[cell.id]] : null}
                feedback={feedbackByCellId[cell.id]}
                hasSelectedOption={Boolean(selectedOptionId)}
                onCellClick={onCellClick}
                onClearCell={onClearCell}
              />
            );
          };
          return (
            <div
              key={tbl.id}
              style={{
                marginTop: tblIdx > 0 ? "1.35rem" : 0,
                border: "1px solid rgba(51, 65, 85, 0.75)",
                borderRadius: "10px",
                padding: "1.25rem 1.5rem",
                background: "rgba(15, 23, 42, 0.85)",
                display: "flex",
                flexDirection: "column",
                gap: "0.85rem",
              }}
            >
              <div style={{ textAlign: "center", fontWeight: 700, fontSize: "0.82rem", color: "#db2777", letterSpacing: "0.08em" }}>
                {tbl.table_title?.toUpperCase() || "ARTICLE / REPORT WRITING (120–150 WORDS • CBSE MASTHEAD)"}
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "#6366f1", letterSpacing: "0.06em", marginBottom: "0.25rem" }}>
                  FORMAT • TITLE / HEADING & BYLINE (CENTRE)
                </div>
                <div style={{ maxWidth: "460px", margin: "0 auto" }}>{getDrop(0)}</div>
              </div>
              {[1, 2, 3].map((rIdx) => (
                <div key={rIdx}>
                  <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "#94a3b8", marginBottom: "0.25rem" }}>
                    {rIdx}. Body Sentence {rIdx}
                  </div>
                  {getDrop(rIdx)}
                </div>
              ))}
            </div>
          );
        })
      ) : question.question_data?.layout === "letter" ? (
        question.tables.map((tbl, tblIdx) => {
          const rows = tbl.rows || [];
          const getStatic = (rIdx) => {
            const cells = [...(rows[rIdx]?.cells || [])].sort((a, b) => a.col_index - b.col_index);
            return cells[1]?.static_text || "";
          };
          const getDrop = (rIdx) => {
            const cells = [...(rows[rIdx]?.cells || [])].sort((a, b) => a.col_index - b.col_index);
            const cell = cells[1];
            if (!cell) return null;
            return (
              <DropCell
                cell={cell}
                placedOption={placedAnswers[cell.id] ? optionById[placedAnswers[cell.id]] : null}
                feedback={feedbackByCellId[cell.id]}
                hasSelectedOption={Boolean(selectedOptionId)}
                onCellClick={onCellClick}
                onClearCell={onClearCell}
              />
            );
          };
          return (
            <div
              key={tbl.id}
              style={{
                marginTop: tblIdx > 0 ? "1.35rem" : 0,
                border: "1px solid rgba(51, 65, 85, 0.75)",
                borderRadius: "10px",
                padding: "1.25rem 1.5rem",
                background: "rgba(15, 23, 42, 0.85)",
                display: "flex",
                flexDirection: "column",
                gap: "0.75rem",
              }}
            >
              <div style={{ fontSize: "0.86rem", color: "#cbd5e1", whiteSpace: "pre-line", fontWeight: 500 }}>
                {getStatic(0)}
              </div>
              <div style={{ fontSize: "0.86rem", color: "#cbd5e1", fontWeight: 600 }}>
                {getStatic(1)}
              </div>
              <div style={{ fontSize: "0.86rem", color: "#cbd5e1", whiteSpace: "pre-line", fontWeight: 500 }}>
                {getStatic(2)}
              </div>

              <div>
                <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "#6366f1", letterSpacing: "0.06em", marginBottom: "0.25rem" }}>
                  FORMAT • SUBJECT LINE
                </div>
                {getDrop(3)}
              </div>

              <div style={{ fontSize: "0.88rem", fontWeight: 600, color: "#f1f5f9" }}>
                {getStatic(4)}
              </div>

              <div>
                <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "#475569", marginBottom: "0.25rem" }}>
                  1. Paragraph / Sentence 1
                </div>
                {getDrop(5)}
              </div>

              <div>
                <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "#475569", marginBottom: "0.25rem" }}>
                  2. Paragraph / Sentence 2
                </div>
                {getDrop(6)}
              </div>

              <div style={{ maxWidth: "340px" }}>
                <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "#6366f1", letterSpacing: "0.06em", marginBottom: "0.25rem" }}>
                  FORMAT • COMPLIMENTARY CLOSE & SIGNATORY
                </div>
                {getDrop(7)}
              </div>
            </div>
          );
        })
      ) : question.question_data?.layout === "notice" ? (
        question.tables.map((tbl, tblIdx) => {
          const rows = tbl.rows || [];
          const getDrop = (rIdx) => {
            const cells = [...(rows[rIdx]?.cells || [])].sort((a, b) => a.col_index - b.col_index);
            const cell = cells[1];
            if (!cell) return null;
            return (
              <DropCell
                cell={cell}
                placedOption={placedAnswers[cell.id] ? optionById[placedAnswers[cell.id]] : null}
                feedback={feedbackByCellId[cell.id]}
                hasSelectedOption={Boolean(selectedOptionId)}
                onCellClick={onCellClick}
                onClearCell={onClearCell}
              />
            );
          };
          return (
            <div
              key={tbl.id}
              style={{
                marginTop: tblIdx > 0 ? "1.35rem" : 0,
                border: "2px solid #cbd5e1",
                borderRadius: "10px",
                padding: "1.25rem 1.5rem",
                background: "rgba(15, 23, 42, 0.85)",
                display: "flex",
                flexDirection: "column",
                gap: "0.85rem",
              }}
            >
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "#6366f1", letterSpacing: "0.06em", marginBottom: "0.25rem" }}>
                  FORMAT • ISSUING AUTHORITY (TOP-CENTRE)
                </div>
                <div style={{ maxWidth: "360px", margin: "0 auto" }}>{getDrop(0)}</div>
              </div>

              <div style={{ textAlign: "center", fontWeight: 800, letterSpacing: "0.35em", fontSize: "1.05rem", color: "#f1f5f9" }}>
                N O T I C E
              </div>

              <div style={{ fontSize: "0.88rem", fontWeight: 600, color: "#cbd5e1" }}>
                Date: 14th October, 2025
              </div>

              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "#6366f1", letterSpacing: "0.06em", marginBottom: "0.25rem" }}>
                  FORMAT • NOTICE HEADING (CENTRE)
                </div>
                <div style={{ maxWidth: "420px", margin: "0 auto" }}>{getDrop(3)}</div>
              </div>

              <div>
                <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "#475569", marginBottom: "0.25rem" }}>
                  1. Body Sentence 1 (What, Date, Time, Venue)
                </div>
                {getDrop(4)}
              </div>

              <div>
                <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "#475569", marginBottom: "0.25rem" }}>
                  2. Body Sentence 2 (Details & Registration)
                </div>
                {getDrop(5)}
              </div>

              <div style={{ maxWidth: "260px" }}>
                <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "#6366f1", letterSpacing: "0.06em", marginBottom: "0.25rem" }}>
                  FORMAT • SIGNATORY (BOTTOM-LEFT)
                </div>
                {getDrop(6)}
              </div>
            </div>
          );
        })
      ) : question.question_data?.layout === "formula" ? (
        question.tables.map((tbl, tblIdx) => (
          <div key={tbl.id} style={{ marginTop: tblIdx > 0 ? "1.35rem" : 0, display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div className="table-header-titles">
              <h2>{tbl.table_title}</h2>
              {tbl.table_subtitle && <p>{tbl.table_subtitle}</p>}
            </div>
            {(tbl.rows || []).map((row) => {
              const cells = [...(row.cells || [])].sort((a, b) => a.col_index - b.col_index);
              const labelCell = cells.find((c) => c.col_index === 0);
              const numCell = cells.find((c) => c.col_index === 1);
              const denCell = cells.find((c) => c.col_index === 2);
              const resCell = cells.find((c) => c.col_index === 3);
              const hasFraction = numCell && denCell && (numCell.cell_mode !== "empty" || denCell.cell_mode !== "empty");

              const renderDrop = (cell) => (
                <DropCell
                  cell={cell}
                  placedOption={placedAnswers[cell.id] ? optionById[placedAnswers[cell.id]] : null}
                  feedback={feedbackByCellId[cell.id]}
                  hasSelectedOption={Boolean(selectedOptionId)}
                  onCellClick={onCellClick}
                  onClearCell={onClearCell}
                />
              );

              return (
                <div
                  key={row.id}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "145px 1fr",
                    alignItems: "center",
                    gap: "0.6rem",
                    padding: "0.85rem 1rem",
                    background: "rgba(15, 23, 42, 0.75)",
                    border: "1px solid rgba(51, 65, 85, 0.7)",
                    borderRadius: "12px",
                  }}
                >
                  <strong style={{ fontSize: "0.92rem", color: "#f1f5f9" }}>
                    {renderMathText(labelCell?.static_text || "")}
                  </strong>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                    <strong style={{ fontSize: "1.05rem", color: "#94a3b8" }}>=</strong>
                    {hasFraction && (
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.3rem" }}>
                        <div style={{ minWidth: "130px" }}>{renderDrop(numCell)}</div>
                        <div style={{ width: "100%", height: "2px", background: "#6366f1", borderRadius: "2px" }} />
                        <div style={{ minWidth: "130px" }}>{renderDrop(denCell)}</div>
                      </div>
                    )}
                    {resCell && (
                      <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
                        {hasFraction && <strong style={{ fontSize: "1.05rem", color: "#94a3b8" }}>=</strong>}
                        <div style={{ minWidth: "120px" }}>{renderDrop(resCell)}</div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ))
      ) : (
        question.tables.map((tbl, tblIdx) => (
        <div key={tbl.id} style={{ marginTop: tblIdx > 0 ? "1.35rem" : 0 }}>
          <div className="table-header-titles">
            <h2>{tbl.table_title}</h2>
            {tbl.table_subtitle && <p>{tbl.table_subtitle}</p>}
          </div>

          <div className="journal-table-wrap">
            <table className="journal-table">
              <thead>
                <tr>
                  {tbl.table_headers.map((header, idx) => (
                    <th key={idx} className={getColClass(idx, tbl.table_headers)}>
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tbl.rows.map((row, rowIdx) => {
                  const prevRow = rowIdx > 0 ? tbl.rows[rowIdx - 1] : null;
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
                          <td
                            key={cell.id}
                            className={getColClass(cell.col_index, tbl.table_headers)}
                          >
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
        </div>
      ))
      )}

      <div className="table-actions">
        <button type="button" className="btn" onClick={onReset}>
          <RotateCcw size={16} />
          Reset Table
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
              background: "rgba(15, 23, 42, 0.85)",
              borderRadius: "12px",
              maxWidth: "780px",
              width: "100%",
              maxHeight: "85vh",
              overflowY: "auto",
              padding: "1.25rem 1.5rem",
              boxShadow: "0 20px 50px rgba(0, 0, 0, 0.25)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem", gap: "0.5rem" }}>
              <strong style={{ fontSize: "1.05rem" }}>Official Marking Scheme Solution</strong>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                {JSON.parse(localStorage.getItem("learnify_user") || "{}").role === "admin" && solutionData?.table_solutions?.length > 0 && (
                  <button
                    type="button"
                    className="btn"
                    onClick={() => setEditMode((prev) => !prev)}
                  >
                    {editMode ? "Cancel Edit" : "Edit Answer"}
                  </button>
                )}
                {editMode && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleSaveEditedTables}
                    disabled={savingTables}
                  >
                    {savingTables ? "Saving..." : "Save Changes"}
                  </button>
                )}
                <button type="button" className="btn" onClick={() => setShowSolution(false)}>
                  Close Solution
                </button>
              </div>
            </div>

            {editMode ? (
              editTables.map((tbl, tIdx) => (
                <div key={tIdx} style={{ width: "100%", overflowX: "auto", marginBottom: "1rem" }}>
                  <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.4rem" }}>
                    <button
                      type="button"
                      className="btn"
                      onClick={() => {
                        const next = [...editTables];
                        next[tIdx].rows.push(new Array(next[tIdx].table_headers.length).fill(""));
                        setEditTables(next);
                      }}
                    >
                      + Add Row
                    </button>
                    <button
                      type="button"
                      className="btn"
                      onClick={() => {
                        const next = [...editTables];
                        next[tIdx].table_headers.push("New Col");
                        next[tIdx].rows = next[tIdx].rows.map((r) => [...r, ""]);
                        setEditTables(next);
                      }}
                    >
                      + Add Column
                    </button>
                  </div>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem", border: "1px solid #cbd5e1" }}>
                    <thead>
                      <tr style={{ background: "#f1f5f9" }}>
                        {tbl.table_headers.map((h, cIdx) => (
                          <th key={cIdx} style={{ border: "1px solid #cbd5e1", padding: "0.25rem" }}>
                            <div style={{ display: "flex", gap: "0.25rem", alignItems: "center" }}>
                              <input
                                type="text"
                                value={h}
                                onChange={(e) => {
                                  const next = [...editTables];
                                  next[tIdx].table_headers[cIdx] = e.target.value;
                                  setEditTables(next);
                                }}
                                style={{ width: "100%", padding: "0.25rem", fontWeight: 600, border: "1px solid #e2e8f0" }}
                              />
                              {tbl.table_headers.length > 1 && (
                                <button
                                  type="button"
                                  title="Delete column"
                                  onClick={() => {
                                    const next = [...editTables];
                                    next[tIdx].table_headers.splice(cIdx, 1);
                                    next[tIdx].rows = next[tIdx].rows.map((r) => r.filter((_, i) => i !== cIdx));
                                    setEditTables(next);
                                  }}
                                  style={{ border: "none", background: "#fee2e2", color: "#b91c1c", borderRadius: "4px", cursor: "pointer", padding: "0.15rem 0.35rem" }}
                                >
                                  ×
                                </button>
                              )}
                            </div>
                          </th>
                        ))}
                        <th style={{ border: "1px solid #cbd5e1", padding: "0.25rem", width: "36px" }}></th>
                      </tr>
                    </thead>
                    <tbody>
                      {tbl.rows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {tbl.table_headers.map((_, cIdx) => (
                            <td key={cIdx} style={{ border: "1px solid #cbd5e1", padding: "0.25rem" }}>
                              <input
                                type="text"
                                value={row[cIdx] || ""}
                                onChange={(e) => {
                                  const next = [...editTables];
                                  next[tIdx].rows[rIdx][cIdx] = e.target.value;
                                  setEditTables(next);
                                }}
                                style={{ width: "100%", padding: "0.25rem", border: "1px solid #e2e8f0" }}
                              />
                            </td>
                          ))}
                          <td style={{ border: "1px solid #cbd5e1", padding: "0.25rem", textAlign: "center" }}>
                            <button
                              type="button"
                              title="Delete row"
                              onClick={() => {
                                const next = [...editTables];
                                next[tIdx].rows.splice(rIdx, 1);
                                setEditTables(next);
                              }}
                              style={{ border: "none", background: "#fee2e2", color: "#b91c1c", borderRadius: "4px", cursor: "pointer", padding: "0.15rem 0.4rem" }}
                            >
                              ×
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))
            ) : question.question_data?.layout === "article" && solutionData?.table_solutions?.length > 0 ? (
              solutionData.table_solutions.map((tbl, tIdx) => {
                const rows = tbl.rows || [];
                const val = (rIdx) => rows[rIdx]?.[1] || "";
                const pillStyle = {
                  display: "inline-block",
                  padding: "0.4rem 0.75rem",
                  border: "1.5px solid #16a34a",
                  borderRadius: "8px",
                  background: "rgba(15, 23, 42, 0.9)",
                  color: "#15803d",
                  fontWeight: 600,
                  fontSize: "0.88rem",
                };
                return (
                  <div
                    key={tIdx}
                    style={{
                      border: "1px solid #cbd5e1",
                      borderRadius: "10px",
                      padding: "1.25rem 1.5rem",
                      background: "rgba(15, 23, 42, 0.85)",
                      display: "flex",
                      flexDirection: "column",
                      gap: "0.85rem",
                    }}
                  >
                    <div style={{ textAlign: "center", fontWeight: 700, fontSize: "0.82rem", color: "#db2777", letterSpacing: "0.08em" }}>
                      {tbl.table_title?.toUpperCase() || "ARTICLE / REPORT WRITING (120–150 WORDS • CBSE MASTHEAD)"}
                    </div>
                    <div style={{ textAlign: "center" }}>
                      <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "#6366f1", letterSpacing: "0.06em", marginBottom: "0.25rem" }}>
                        FORMAT • TITLE / HEADING & BYLINE (CENTRE)
                      </div>
                      <span style={pillStyle}>{val(0)}</span>
                    </div>
                    {[1, 2, 3].map((rIdx) => (
                      <div key={rIdx}>
                        <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "#94a3b8", marginBottom: "0.25rem" }}>
                          {rIdx}. Body Sentence {rIdx}
                        </div>
                        <div style={{ ...pillStyle, display: "block" }}>{val(rIdx)}</div>
                      </div>
                    ))}
                  </div>
                );
              })
            ) : question.question_data?.layout === "notice" && solutionData?.table_solutions?.length > 0 ? (
              solutionData.table_solutions.map((tbl, tIdx) => {
                const rows = tbl.rows || [];
                const val = (rIdx) => rows[rIdx]?.[1] || "";
                const pillStyle = {
                  display: "inline-block",
                  padding: "0.4rem 0.75rem",
                  border: "1.5px solid #16a34a",
                  borderRadius: "8px",
                  background: "rgba(15, 23, 42, 0.9)",
                  color: "#15803d",
                  fontWeight: 600,
                  fontSize: "0.88rem",
                };
                return (
                  <div
                    key={tIdx}
                    style={{
                      border: "2px solid #cbd5e1",
                      borderRadius: "10px",
                      padding: "1.25rem 1.5rem",
                      background: "rgba(15, 23, 42, 0.85)",
                      display: "flex",
                      flexDirection: "column",
                      gap: "0.8rem",
                    }}
                  >
                    <div style={{ textAlign: "center" }}>
                      <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "#6366f1", letterSpacing: "0.06em", marginBottom: "0.25rem" }}>
                        FORMAT • ISSUING AUTHORITY (TOP-CENTRE)
                      </div>
                      <span style={pillStyle}>{val(0)}</span>
                    </div>
                    <div style={{ textAlign: "center", fontWeight: 800, letterSpacing: "0.35em", fontSize: "1.05rem", color: "#f1f5f9" }}>
                      N O T I C E
                    </div>
                    <div style={{ fontSize: "0.88rem", fontWeight: 600, color: "#cbd5e1" }}>
                      Date: {val(2)}
                    </div>
                    <div style={{ textAlign: "center" }}>
                      <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "#6366f1", letterSpacing: "0.06em", marginBottom: "0.25rem" }}>
                        FORMAT • NOTICE HEADING (CENTRE)
                      </div>
                      <span style={pillStyle}>{val(3)}</span>
                    </div>
                    <div>
                      <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "#94a3b8", marginBottom: "0.25rem" }}>
                        1. Body Sentence 1 (What, Date, Time, Venue)
                      </div>
                      <div style={{ ...pillStyle, display: "block" }}>{val(4)}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "#94a3b8", marginBottom: "0.25rem" }}>
                        2. Body Sentence 2 (Details & Registration)
                      </div>
                      <div style={{ ...pillStyle, display: "block" }}>{val(5)}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "#6366f1", letterSpacing: "0.06em", marginBottom: "0.25rem" }}>
                        FORMAT • SIGNATORY (BOTTOM-LEFT)
                      </div>
                      <span style={pillStyle}>{val(6)}</span>
                    </div>
                  </div>
                );
              })
            ) : question.question_data?.layout === "letter" && solutionData?.table_solutions?.length > 0 ? (
              solutionData.table_solutions.map((tbl, tIdx) => {
                const rows = tbl.rows || [];
                const val = (rIdx) => rows[rIdx]?.[1] || "";
                const pillStyle = {
                  display: "inline-block",
                  padding: "0.4rem 0.75rem",
                  border: "1.5px solid #16a34a",
                  borderRadius: "8px",
                  background: "rgba(15, 23, 42, 0.9)",
                  color: "#15803d",
                  fontWeight: 600,
                  fontSize: "0.88rem",
                };
                return (
                  <div
                    key={tIdx}
                    style={{
                      border: "1px solid #cbd5e1",
                      borderRadius: "10px",
                      padding: "1.25rem 1.5rem",
                      background: "rgba(15, 23, 42, 0.85)",
                      display: "flex",
                      flexDirection: "column",
                      gap: "0.75rem",
                    }}
                  >
                    <div style={{ fontSize: "0.86rem", color: "#cbd5e1", whiteSpace: "pre-line", fontWeight: 500 }}>{val(0)}</div>
                    <div style={{ fontSize: "0.86rem", color: "#cbd5e1", fontWeight: 600 }}>{val(1)}</div>
                    <div style={{ fontSize: "0.86rem", color: "#cbd5e1", whiteSpace: "pre-line", fontWeight: 500 }}>{val(2)}</div>
                    <div>
                      <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "#6366f1", letterSpacing: "0.06em", marginBottom: "0.25rem" }}>
                        FORMAT • SUBJECT LINE
                      </div>
                      <span style={pillStyle}>{val(3)}</span>
                    </div>
                    <div style={{ fontSize: "0.88rem", fontWeight: 600, color: "#f1f5f9" }}>{val(4)}</div>
                    <div>
                      <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "#94a3b8", marginBottom: "0.25rem" }}>
                        1. Paragraph / Sentence 1
                      </div>
                      <div style={{ ...pillStyle, display: "block" }}>{val(5)}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "#94a3b8", marginBottom: "0.25rem" }}>
                        2. Paragraph / Sentence 2
                      </div>
                      <div style={{ ...pillStyle, display: "block" }}>{val(6)}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "#6366f1", letterSpacing: "0.06em", marginBottom: "0.25rem" }}>
                        FORMAT • COMPLIMENTARY CLOSE & SIGNATORY
                      </div>
                      <span style={pillStyle}>{val(7)}</span>
                    </div>
                  </div>
                );
              })
            ) : question.question_data?.layout === "formula" && solutionData?.table_solutions?.length > 0 ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
                {solutionData.table_solutions.map((tbl, tIdx) =>
                  (tbl.rows || []).map((row, rIdx) => {
                    const [label, num, den, res] =
                      row.length === 2 ? [row[0], null, null, row[1]] : row;
                    const hasFrac = Boolean(num || den);
                    return (
                      <div
                        key={`${tIdx}-${rIdx}`}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.75rem",
                          padding: "0.75rem 1rem",
                          background: "rgba(15, 23, 42, 0.85)",
                          border: "1px solid #e2e8f0",
                          borderRadius: "10px",
                          fontSize: "0.95rem",
                        }}
                      >
                        <strong style={{ minWidth: "140px" }}>{renderMathText(label)} =</strong>
                        {hasFrac && (
                          <>
                            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                              <span style={{ padding: "0.15rem 0.5rem" }}>{renderMathText(num)}</span>
                              <div style={{ width: "100%", height: "2px", background: "#6366f1" }} />
                              <span style={{ padding: "0.15rem 0.5rem" }}>{renderMathText(den)}</span>
                            </div>
                            <strong>=</strong>
                          </>
                        )}
                        <strong style={{ color: "#4ade80" }}>{renderMathText(res)}</strong>
                      </div>
                    );
                  })
                )}
              </div>
            ) : solutionData?.table_solutions?.length > 0 ? (
              <>
                {solutionData.table_solutions.map((tbl, tIdx) => (
                  <div key={tIdx} style={{ width: "100%", overflowX: "auto", marginBottom: "0.75rem" }}>
                    <table
                      style={{
                        width: "100%",
                        borderCollapse: "collapse",
                        fontSize: "0.88rem",
                        border: "1px solid #cbd5e1",
                      }}
                    >
                      <thead>
                        <tr style={{ background: "#f1f5f9" }}>
                          {(tbl.table_headers || []).map((h, i) => (
                            <th key={i} style={{ border: "1px solid #cbd5e1", padding: "0.5rem 0.65rem", textAlign: "left" }}>
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {(tbl.rows || []).map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cellText, cIdx) => (
                              <td key={cIdx} style={{ border: "1px solid #cbd5e1", padding: "0.45rem 0.65rem" }}>
                                {renderMathText(cellText || "")}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ))}
                {(solutionData?.marking_scheme_raw || question.question_data?.marking_scheme_raw) && (
                  <pre style={{ margin: "0.5rem 0 0", whiteSpace: "pre-wrap", fontSize: "0.88rem", background: "rgba(15, 23, 42, 0.85)", padding: "0.75rem", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                    {solutionData?.marking_scheme_raw || question.question_data.marking_scheme_raw}
                  </pre>
                )}
              </>
            ) : (solutionData?.marking_scheme_raw || question.question_data?.marking_scheme_raw) ? (
              <pre style={{ margin: 0, whiteSpace: "pre-wrap", fontSize: "0.88rem", background: "rgba(15, 23, 42, 0.85)", padding: "0.75rem", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                {solutionData?.marking_scheme_raw || question.question_data.marking_scheme_raw}
              </pre>
            ) : (
              <span>Loading...</span>
            )}
          </div>
        </div>
      )}

      {submitResult && (
        <div className={`result-banner ${submitResult.is_correct ? "pass" : "partial"}`}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
            {submitResult.is_correct ? (
              <CheckCircle2 size={18} />
            ) : (
              <AlertCircle size={18} />
            )}
            {submitResult.is_correct
              ? "Excellent! All entries are completely correct."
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
