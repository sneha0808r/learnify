import React, { useEffect, useState } from "react";
import { ArrowRight, Plus, Trash2 } from "lucide-react";
import { api } from "../api/client";

const TYPE_LABELS = {
  mcq: "MCQ",
  case_mcq: "Case Study",
  table_dnd: "Table D&D",
  steps_fill: "Steps",
  subjective: "Theory",
};

export default function QuestionListPage({ onOpenQuestion, onOpenAdd }) {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadQuestions = () => {
    setLoading(true);
    setError("");
    api
      .listQuestions()
      .then((data) => setQuestions(data))
      .catch((err) => setError(err.message || "Failed to load questions"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadQuestions();
  }, []);

  const handleDelete = async (id, code) => {
    if (!window.confirm(`Delete question ${code}?`)) return;
    try {
      await api.deleteQuestion(id);
      setQuestions((prev) => prev.filter((q) => q.id !== id));
    } catch (err) {
      setError(err.message || "Failed to delete question");
    }
  };

  return (
    <div>
      <div className="list-header">
        <div>
          <h1 style={{ margin: 0, fontSize: "1.45rem" }}>Practice Questions</h1>
          <p style={{ margin: "0.2rem 0 0", color: "#475569", fontSize: "0.92rem" }}>
            Select an MCQ, Case Study, or Table question to solve.
          </p>
        </div>

        <button type="button" className="btn btn-primary" onClick={onOpenAdd}>
          <Plus size={16} />
          Add Question
        </button>
      </div>

      {error && <div className="error-box">{error}</div>}

      {loading ? (
        <div className="panel-card">Loading questions from MySQL...</div>
      ) : questions.length === 0 ? (
        <div className="panel-card">
          No questions found. Run <code>database/seed.sql</code> or click{" "}
          <strong>Add Question</strong>.
        </div>
      ) : (
        <div className="question-cards-grid">
          {questions.map((q) => (
            <div key={q.id} className="q-list-card">
              <div>
                <div className="q-meta">
                  <span className="badge badge-code">Q. {q.question_number}</span>
                  <span className="badge badge-topic">
                    {TYPE_LABELS[q.question_type] || q.question_type}
                  </span>
                  {q.topic && <span className="badge badge-topic">{q.topic}</span>}
                </div>
                {q.table_title && (
                  <h3 style={{ margin: "0 0 0.4rem", fontSize: "1rem" }}>
                    {q.table_title}
                  </h3>
                )}
                <p>{q.question_text?.replace(/\\_/g, "_")}</p>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingTop: "0.6rem",
                  borderTop: "1px solid #e2e8f0",
                }}
              >
                <span style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600 }}>
                  {q.item_count}{" "}
                  {q.question_type === "mcq" || q.question_type === "case_mcq"
                    ? "question(s)"
                    : "interactive cells"}
                </span>

                <div style={{ display: "flex", gap: "0.4rem" }}>
                  <button
                    type="button"
                    className="btn btn-danger-ghost"
                    title="Delete question"
                    onClick={() => handleDelete(q.id, q.question_code)}
                  >
                    <Trash2 size={15} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => onOpenQuestion(q.id)}
                  >
                    Solve
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
