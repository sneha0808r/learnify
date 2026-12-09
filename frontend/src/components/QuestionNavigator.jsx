import React, { useEffect, useState } from "react";
import { ChevronRight, X } from "lucide-react";

export default function QuestionNavigator({ currentQuestionId, onSelectQuestion }) {
  const [open, setOpen] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [attemptMap, setAttemptMap] = useState({});

  useEffect(() => {
    fetch("/api/questions")
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => {
        if (Array.isArray(list)) setQuestions(list);
      })
      .catch(() => {});

    fetch("/api/questions/attempts/summary")
      .then((r) => (r.ok ? r.json() : {}))
      .then((data) => {
        const map = {};
        for (const a of data.recent_attempts || []) {
          map[a.question_id] = a;
        }
        setAttemptMap(map);
      })
      .catch(() => {});
  }, [currentQuestionId]);

  const currentQuestion = questions.find((q) => q.id === currentQuestionId);
  const isEnglish = currentQuestion?.question_code?.startsWith("ENG-");
  const isMath = currentQuestion?.question_code?.startsWith("MATH-");
  const isSci10 = currentQuestion?.question_code?.startsWith("SCI10-");
  const visibleQuestions = questions
    .filter((q) => {
      if (isEnglish) return q.question_code?.startsWith("ENG-");
      if (isMath) return q.question_code?.startsWith("MATH-");
      if (isSci10) return q.question_code?.startsWith("SCI10-");
      return !q.question_code?.startsWith("ENG-") && !q.question_code?.startsWith("MATH-") && !q.question_code?.startsWith("SCI10-");
    })
    .sort((a, b) => {
      if (!isEnglish) return 0;
      const parse = (code = "") => {
        const m = code.match(/^ENG-Q(\d+)([a-z]?)-(.+)$/);
        if (!m) return [999, "", code];
        const romanOrder = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x"];
        const rIdx = romanOrder.indexOf(m[3]);
        return [Number(m[1]), m[2] || "", rIdx >= 0 ? rIdx : m[3]];
      };
      const pa = parse(a.question_code);
      const pb = parse(b.question_code);
      if (pa[0] !== pb[0]) return pa[0] - pb[0];
      if (pa[1] !== pb[1]) return pa[1].localeCompare(pb[1]);
      if (typeof pa[2] === "number" && typeof pb[2] === "number") return pa[2] - pb[2];
      return String(pa[2]).localeCompare(String(pb[2]));
    });

  const sections = isEnglish
    ? [
        {
          title: "SECTION A • READING SKILLS",
          items: visibleQuestions
            .map((q, idx) => ({ q, num: idx + 1 }))
            .filter(({ q }) => q.topic?.includes("Section A")),
        },
        {
          title: "SECTION B • CREATIVE WRITING SKILLS",
          items: visibleQuestions
            .map((q, idx) => ({ q, num: idx + 1 }))
            .filter(({ q }) => q.topic?.includes("Section B")),
        },
        {
          title: "SECTION C • LITERATURE",
          items: visibleQuestions
            .map((q, idx) => ({ q, num: idx + 1 }))
            .filter(({ q }) => q.topic?.includes("Section C")),
        },
      ]
    : isMath
    ? [
        {
          title: "SECTION A • MCQs & ASSERTION-REASON",
          items: visibleQuestions
            .map((q, idx) => ({ q, num: idx + 1 }))
            .filter(({ q }) => q.topic?.includes("Section A")),
        },
        {
          title: "SECTION B • VSA (2 MARKS)",
          items: visibleQuestions
            .map((q, idx) => ({ q, num: idx + 1 }))
            .filter(({ q }) => q.topic?.includes("Section B")),
        },
        {
          title: "SECTION C • SA (3 MARKS)",
          items: visibleQuestions
            .map((q, idx) => ({ q, num: idx + 1 }))
            .filter(({ q }) => q.topic?.includes("Section C")),
        },
        {
          title: "SECTION D • LA (5 MARKS)",
          items: visibleQuestions
            .map((q, idx) => ({ q, num: idx + 1 }))
            .filter(({ q }) => q.topic?.includes("Section D")),
        },
        {
          title: "SECTION E • CASE STUDY (4 MARKS)",
          items: visibleQuestions
            .map((q, idx) => ({ q, num: idx + 1 }))
            .filter(({ q }) => q.topic?.includes("Section E")),
        },
      ]
    : isSci10
    ? [
        {
          title: "SECTION A • BIOLOGY",
          items: visibleQuestions
            .map((q, idx) => ({ q, num: idx + 1 }))
            .filter(({ q }) => q.topic?.includes("Section A")),
        },
        {
          title: "SECTION B • CHEMISTRY",
          items: visibleQuestions
            .map((q, idx) => ({ q, num: idx + 1 }))
            .filter(({ q }) => q.topic?.includes("Section B")),
        },
        {
          title: "SECTION C • PHYSICS",
          items: visibleQuestions
            .map((q, idx) => ({ q, num: idx + 1 }))
            .filter(({ q }) => q.topic?.includes("Section C")),
        },
      ]
    : (() => {
        const mcqs = visibleQuestions.filter(
          (q) => q.question_type === "mcq" || q.question_type === "case_mcq"
        );
        const tabular = visibleQuestions.filter(
          (q) =>
            q.question_type !== "mcq" &&
            q.question_type !== "case_mcq" &&
            q.question_data?.layout !== "formula"
        );
        const numerical = visibleQuestions.filter(
          (q) =>
            q.question_type !== "mcq" &&
            q.question_type !== "case_mcq" &&
            q.question_data?.layout === "formula"
        );
        let seq = 1;
        return [
          {
            title: "SECTION A • MCQs",
            items: mcqs.map((q) => ({ q, num: seq++ })),
          },
          {
            title: "SECTION B • TABULAR QUESTIONS",
            items: tabular.map((q) => ({ q, num: seq++ })),
          },
          {
            title: "SECTION C • NUMERICAL QUESTIONS",
            items: numerical.map((q) => ({ q, num: seq++ })),
          },
        ];
      })();

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        title="Open Question Navigator"
        style={{
          position: "fixed",
          left: 0,
          top: "50%",
          transform: "translateY(-50%)",
          zIndex: 900,
          background: "#4f46e5",
          color: "#ffffff",
          border: "none",
          borderRadius: "0 10px 10px 0",
          padding: "0.75rem 0.45rem",
          cursor: "pointer",
          boxShadow: "0 4px 12px rgba(79, 70, 229, 0.35)",
          display: "flex",
          alignItems: "center",
        }}
      >
        <ChevronRight size={18} />
      </button>
    );
  }

  return (
    <div
      style={{
        position: "fixed",
        left: "1rem",
        top: "5rem",
        bottom: "1.5rem",
        width: "280px",
        background: "#0b1120",
        border: "1px solid #1e293b",
        color: "#f8fafc",
        borderRadius: "14px",
        boxShadow: "0 20px 50px rgba(15, 23, 42, 0.2)",
        zIndex: 950,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          padding: "0.85rem 1rem",
          borderBottom: "1px solid #e2e8f0",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: "#0f172a",
          borderBottom: "1px solid #1e293b",
        }}
      >
        <strong style={{ fontSize: "0.95rem", color: "#f8fafc" }}>Questions ({visibleQuestions.length})</strong>
        <button
          type="button"
          onClick={() => setOpen(false)}
          style={{ border: "none", background: "transparent", cursor: "pointer", padding: "0.2rem", color: "#94a3b8" }}
        >
          <X size={16} />
        </button>
      </div>

      <div style={{ padding: "0.9rem", overflowY: "auto", display: "flex", flexDirection: "column", gap: "1rem" }}>
        {sections
          .filter((sec) => sec.items.length > 0)
          .map((sec) => (
            <div key={sec.title}>
              <div
                style={{
                  fontSize: "0.68rem",
                  fontWeight: 700,
                  letterSpacing: "0.05em",
                  color: "#a5b4fc",
                  background: "rgba(99, 102, 241, 0.15)",
                  padding: "0.35rem 0.55rem",
                  borderRadius: "6px",
                  marginBottom: "0.55rem",
                }}
              >
                {sec.title}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "0.4rem" }}>
                {sec.items.map(({ q, num }) => {
                  const active = q.id === currentQuestionId;
                  const att = attemptMap[q.id];
                  const isCorrect = att && (att.is_correct || att.score > 0);
                  const isWrong = att && !isCorrect;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        onSelectQuestion(q.id);
                        setOpen(false);
                      }}
                      style={{
                        padding: "0.4rem 0.2rem",
                        borderRadius: "8px",
                        border: active
                          ? "2px solid #6366f1"
                          : isCorrect
                          ? "1px solid #16a34a"
                          : isWrong
                          ? "1px solid #dc2626"
                          : "1px solid #334155",
                        background: active
                          ? "#4f46e5"
                          : isCorrect
                          ? "rgba(22, 163, 74, 0.2)"
                          : isWrong
                          ? "rgba(220, 38, 38, 0.2)"
                          : "#0f172a",
                        color: active ? "#ffffff" : isCorrect ? "#4ade80" : isWrong ? "#f87171" : "#e2e8f0",
                        fontWeight: 600,
                        fontSize: "0.78rem",
                        cursor: "pointer",
                      }}
                    >
                      {isEnglish
                        ? q.question_code?.replace(/^ENG-Q(\d+[a-z]?)-(.+)$/, "$1($2)") || num
                        : isMath
                        ? q.question_code?.replace(/^MATH-Q(\d+[a-z]?)-(.+)$/, "$1($2)").replace(/\(iii([ab])\)/, "(iii) $1").replace(/^MATH-Q/, "") || num
                        : isSci10
                        ? q.question_code?.replace(/^SCI10-Q(\d+[a-z]?)-(.+)$/, "$1($2)").replace(/^SCI10-Q/, "") || num
                        : num}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}
