import React, { useEffect, useState } from "react";
import { CheckCircle2, Target, Award, BookOpen, AlertTriangle, ArrowRight } from "lucide-react";

export default function ScorePage({ onBack, onBackToPaper, onOpenQuestion }) {
  const [questions, setQuestions] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [subjectFilter, setSubjectFilter] = useState("ALL");

  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem("learnify_user") || "{}");
    } catch {
      return {};
    }
  })();
  const isAdmin = user.role === "admin";
  const userClass = user.class_division || "12th";

  useEffect(() => {
    fetch("/api/questions")
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => {
        if (Array.isArray(list)) {
          const getClass = (q) => q.question_data?.class_division || (q.question_code?.startsWith("SCI10-") ? "10th" : "12th");
          setQuestions(isAdmin ? list : list.filter((q) => getClass(q) === userClass));
        }
      })
      .catch(() => {});

    fetch("/api/questions/attempts/summary")
      .then((r) => (r.ok ? r.json() : {}))
      .then((data) => {
        const list = Array.isArray(data) ? data : data.recent_attempts || data.items || data.attempts || [];
        setAttempts(list);
      })
      .catch(() => {});
  }, [isAdmin, userClass]);

  const getSubject = (q) => {
    if (q.question_code?.startsWith("ENG-")) return "English";
    if (q.question_code?.startsWith("MATH-")) return "Mathematics";
    if (q.question_code?.startsWith("SCI10-")) return "Science";
    return "Accountancy";
  };

  const visibleQuestions = subjectFilter === "ALL" ? questions : questions.filter((q) => getSubject(q) === subjectFilter);
  const qIds = new Set(visibleQuestions.map((q) => q.id));
  const latestByQ = {};
  for (const a of attempts) {
    if (qIds.has(a.question_id)) latestByQ[a.question_id] = a;
  }

  const attemptedList = Object.values(latestByQ);
  const attemptedCount = attemptedList.length;
  const correctCount = attemptedList.filter((a) => a.is_correct || a.score > 0).length;
  const incorrectList = attemptedList.filter((a) => !(a.is_correct || a.score > 0));
  const accuracy = attemptedCount > 0 ? Math.round((correctCount / attemptedCount) * 100) : 0;
  const totalScore = attemptedList.reduce((acc, a) => acc + (a.score || 0), 0);

  const subjectNames = Array.from(new Set(questions.map(getSubject)));
  const subjectStats = subjectNames.map((name) => {
    const qs = questions.filter((q) => getSubject(q) === name);
    const att = qs.filter((q) => latestByQ[q.id]);
    const cor = att.filter((q) => latestByQ[q.id].is_correct || latestByQ[q.id].score > 0);
    const acc = att.length > 0 ? Math.round((cor.length / att.length) * 100) : 0;
    return { name, total: qs.length, attempted: att.length, accuracy: acc };
  });

  const strongAreas = subjectStats.filter((s) => s.attempted > 0 && s.accuracy >= 70);
  const weakAreas = subjectStats.filter((s) => s.attempted > 0 && s.accuracy < 70);

  const cardStyle = {
    background: "#0f172a",
    border: "1px solid #1e293b",
    borderRadius: "12px",
    padding: "1rem 1.25rem",
    color: "#f8fafc",
  };

  return (
    <div style={{ maxWidth: "1060px", margin: "1.5rem auto", padding: "0 1rem", color: "#f8fafc" }}>
      <div style={{ background: "#0b1120", border: "1px solid #1e293b", borderRadius: "16px", padding: "1.5rem" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem", flexWrap: "wrap", gap: "0.75rem" }}>
          <div>
            <h2 style={{ margin: 0, fontSize: "1.4rem", color: "#ffffff" }}>
              Your Class {userClass} All-Subjects Journey
            </h2>
            <p style={{ margin: "0.25rem 0 0", fontSize: "0.85rem", color: "#94a3b8" }}>
              Every question you practice is a step towards a brighter you!
            </p>
          </div>
          <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              style={{ background: "#0f172a", color: "#f8fafc", border: "1px solid #334155", borderRadius: "8px", padding: "0.45rem 0.75rem", fontSize: "0.85rem" }}
            >
              <option value="ALL">All Subjects</option>
              {subjectNames.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <button type="button" className="btn btn-primary" onClick={onBackToPaper || onBack}>
              {onBackToPaper ? "← Back to Paper" : "← Dashboard"}
            </button>
          </div>
        </div>

        {/* 4 KPI Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.9rem", marginBottom: "1.25rem" }}>
          <div style={cardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", color: "#94a3b8", fontSize: "0.78rem" }}>
              <span>Attempted</span>
              <BookOpen size={16} color="#38bdf8" />
            </div>
            <div style={{ fontSize: "1.6rem", fontWeight: 700, marginTop: "0.35rem" }}>{attemptedCount}</div>
            <div style={{ fontSize: "0.75rem", color: "#64748b" }}>of {visibleQuestions.length} questions</div>
          </div>

          <div style={cardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", color: "#94a3b8", fontSize: "0.78rem" }}>
              <span>Accuracy</span>
              <Target size={16} color="#10b981" />
            </div>
            <div style={{ fontSize: "1.6rem", fontWeight: 700, marginTop: "0.35rem" }}>{accuracy}%</div>
            <div style={{ fontSize: "0.75rem", color: "#64748b" }}>{correctCount} correct • {incorrectList.length} incorrect</div>
          </div>

          <div style={cardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", color: "#94a3b8", fontSize: "0.78rem" }}>
              <span>Score</span>
              <Award size={16} color="#a855f7" />
            </div>
            <div style={{ fontSize: "1.6rem", fontWeight: 700, marginTop: "0.35rem" }}>{totalScore}</div>
            <div style={{ fontSize: "0.75rem", color: "#64748b" }}>Total marks achieved</div>
          </div>
        </div>

        {/* Subject Breakdown */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.9rem", marginBottom: "1.25rem" }}>
          {subjectStats.map((s) => (
            <div key={s.name} style={cardStyle}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
                <strong style={{ fontSize: "0.95rem" }}>{s.name}</strong>
                <span style={{ fontSize: "0.72rem", background: "#1e293b", color: "#38bdf8", padding: "0.2rem 0.5rem", borderRadius: "999px" }}>
                  {s.accuracy}% Accuracy
                </span>
              </div>
              <div style={{ fontSize: "0.82rem", color: "#94a3b8" }}>
                {s.attempted} / {s.total} Qs
              </div>
            </div>
          ))}
        </div>

        {/* Strengths & Weaknesses */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "0.9rem", marginBottom: "1.25rem" }}>
          <div style={cardStyle}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", fontWeight: 700, color: "#34d399", marginBottom: "0.5rem" }}>
              <CheckCircle2 size={16} /> You&apos;re Doing Well
            </div>
            <div style={{ fontSize: "0.84rem", color: "#94a3b8" }}>
              {strongAreas.length > 0
                ? strongAreas.map((s) => `${s.name} (${s.accuracy}%)`).join(", ")
                : "Solve questions cleanly with >= 70% accuracy to highlight your strengths here."}
            </div>
          </div>

          <div style={cardStyle}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", fontWeight: 700, color: "#f87171", marginBottom: "0.5rem" }}>
              <AlertTriangle size={16} /> Needs More Practice
            </div>
            <div style={{ fontSize: "0.84rem", color: "#94a3b8" }}>
              {weakAreas.length > 0
                ? weakAreas.map((s) => `${s.name} (${s.accuracy}%)`).join(", ")
                : "No weak subjects flagged yet — keep practicing!"}
            </div>
          </div>
        </div>

        {/* Review Incorrect */}
        <div style={{ ...cardStyle, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
          <div>
            <strong style={{ fontSize: "0.95rem" }}>Review These Questions</strong>
            <div style={{ fontSize: "0.82rem", color: "#94a3b8", marginTop: "0.2rem" }}>
              {incorrectList.length === 0
                ? "No incorrect questions pending review."
                : `${incorrectList.length} question(s) need review.`}
            </div>
          </div>
          <button
            type="button"
            onClick={onBack}
            style={{
              background: "linear-gradient(135deg, #f97316, #ea580c)",
              color: "#ffffff",
              border: "none",
              borderRadius: "10px",
              padding: "0.65rem 1.1rem",
              fontWeight: 700,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: "0.4rem",
            }}
          >
            Explore Subjects on Dashboard <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
