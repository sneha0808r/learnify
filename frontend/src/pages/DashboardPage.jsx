import React, { useEffect, useState } from "react";
import { BookOpen, ArrowRight, ArrowLeft, Layers, Calculator, TrendingUp, Briefcase } from "lucide-react";

export default function DashboardPage({ onStartPractice, onOpenAllQuestions }) {
  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem("learnify_user") || "{}");
    } catch {
      return {};
    }
  })();
  const isAdmin = user.role === "admin";
  const userClass = user.class_division || "12th";

  const [selectedSubject, setSelectedSubject] = useState(null);
  const [adminClassFilter, setAdminClassFilter] = useState("All");
  const [accQuestions, setAccQuestions] = useState([]);
  const [engQuestions, setEngQuestions] = useState([]);
  const [mathQuestions, setMathQuestions] = useState([]);
  const [sci10Questions, setSci10Questions] = useState([]);

  useEffect(() => {
    fetch("/api/questions")
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => {
        if (Array.isArray(list)) {
          const getClass = (q) => q.question_data?.class_division || (q.question_code?.startsWith("SCI10-") ? "10th" : "12th");
          const classFiltered = isAdmin
            ? adminClassFilter === "All"
              ? list
              : list.filter((q) => getClass(q) === adminClassFilter)
            : list.filter((q) => getClass(q) === userClass);
          setAccQuestions(classFiltered.filter((q) => !q.question_code?.startsWith("ENG-") && !q.question_code?.startsWith("MATH-") && !q.question_code?.startsWith("SCI10-")));
          setEngQuestions(classFiltered.filter((q) => q.question_code?.startsWith("ENG-")));
          setMathQuestions(classFiltered.filter((q) => q.question_code?.startsWith("MATH-")));
          setSci10Questions(classFiltered.filter((q) => q.question_code?.startsWith("SCI10-")));
        }
      })
      .catch(() => {});
  }, [isAdmin, userClass, adminClassFilter]);

  const subjects = [
    {
      id: "accountancy",
      name: "Accountancy",
      icon: BookOpen,
      accent: "#f59e0b",
      papersCount: 1,
      questions: accQuestions,
      paperTitle: "Accountancy 2025 (67/7/1 Set 1)",
      paperMeta: `Full Board Exam Paper • ${accQuestions.length} Questions`,
    },
    {
      id: "english",
      name: "English",
      icon: BookOpen,
      accent: "#10b981",
      papersCount: 1,
      questions: engQuestions,
      paperTitle: "English (Core) 301 (1/1/1 Set 1)",
      paperMeta: `Full Board Exam Paper • ${engQuestions.length} Questions`,
    },
    {
      id: "mathematics",
      name: "Mathematics",
      icon: Calculator,
      accent: "#6366f1",
      papersCount: mathQuestions.length > 0 ? 1 : 0,
      questions: mathQuestions,
      paperTitle: "Mathematics 2026 (65/1/1 Set 1)",
      paperMeta: `Full Board Exam Paper • ${mathQuestions.length} Questions`,
    },
    {
      id: "science10",
      name: "Science (Class 10th)",
      icon: BookOpen,
      accent: "#06b6d4",
      papersCount: sci10Questions.length > 0 ? 1 : 0,
      questions: sci10Questions,
      paperTitle: "Class X Science (Sample Paper 1)",
      paperMeta: `Full Board Exam Paper • ${sci10Questions.length} Questions`,
    },
  ];

  const activeSubject = subjects.find((s) => s.id === selectedSubject);
  const totalQuestions = accQuestions.length + engQuestions.length + mathQuestions.length + sci10Questions.length;

  // View 2: Subject Practice Papers (Image 2)
  if (activeSubject) {
    const firstId = activeSubject.questions[0]?.id || null;
    return (
      <div style={{ maxWidth: "1020px", margin: "2rem auto", padding: "0 1rem" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "280px 1fr",
            borderRadius: "16px",
            overflow: "hidden",
            border: "1px solid #1e293b",
            background: "#0f172a",
            color: "#f8fafc",
            boxShadow: "0 20px 40px rgba(15, 23, 42, 0.25)",
          }}
        >
          {/* Left Panel */}
          <div
            style={{
              background: "linear-gradient(160deg, #334155 0%, #1e293b 100%)",
              padding: "2rem 1.5rem",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div>
              <button
                type="button"
                onClick={() => setSelectedSubject(null)}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "#cbd5e1",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.4rem",
                  cursor: "pointer",
                  padding: 0,
                  fontSize: "0.88rem",
                  marginBottom: "2rem",
                }}
              >
                <ArrowLeft size={16} /> Back to Subjects
              </button>
              <div style={{ fontSize: "0.75rem", letterSpacing: "0.08em", textTransform: "uppercase", color: "#94a3b8", marginBottom: "0.4rem" }}>
                SUBJECT
              </div>
              <h2 style={{ margin: 0, fontSize: "1.75rem", fontWeight: 700 }}>{activeSubject.name}</h2>
              <div style={{ width: "36px", height: "3px", background: activeSubject.accent, marginTop: "0.75rem", borderRadius: "2px" }} />
            </div>

            <div
              style={{
                background: "rgba(255,255,255,0.08)",
                borderRadius: "12px",
                padding: "1rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginTop: "2rem",
              }}
            >
              <div>
                <div style={{ fontSize: "0.7rem", color: "#cbd5e1", textTransform: "uppercase" }}>Questions Available</div>
                <div style={{ fontSize: "1.5rem", fontWeight: 700 }}>{activeSubject.questions.length}</div>
              </div>
              <Layers size={24} color="#94a3b8" />
            </div>
          </div>

          {/* Right Panel */}
          <div style={{ padding: "2rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
              <h3 style={{ margin: 0, fontSize: "1.45rem", color: "#ffffff" }}>{activeSubject.name} Practice Papers</h3>
            </div>
            <p style={{ margin: "0 0 1.5rem", color: "#94a3b8", fontSize: "0.92rem" }}>
              Select a paper set to open the full board exam worksheet and start practicing.
            </p>

            <div
              style={{
                border: "1px solid #1e293b",
                borderRadius: "12px",
                padding: "1.1rem 1.25rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                background: "#1e293b",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.9rem" }}>
                <div
                  style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "10px",
                    background: "rgba(99, 102, 241, 0.2)",
                    color: "#818cf8",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <BookOpen size={20} />
                </div>
                <div>
                  <div style={{ fontWeight: 600, color: "#f8fafc" }}>{activeSubject.paperTitle}</div>
                  <div style={{ fontSize: "0.82rem", color: "#94a3b8" }}>{activeSubject.paperMeta}</div>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                disabled={!firstId}
                onClick={() => firstId && onStartPractice(firstId)}
                style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}
              >
                Start Practice <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // View 1: Main Subjects Dashboard (Image 1)
  return (
    <div style={{ maxWidth: "1020px", margin: "2rem auto", padding: "0 1rem" }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "280px 1fr",
          borderRadius: "16px",
          overflow: "hidden",
          border: "1px solid #1e293b",
          background: "#0f172a",
          color: "#f8fafc",
          boxShadow: "0 20px 40px rgba(15, 23, 42, 0.25)",
        }}
      >
        {/* Left Welcome Panel */}
        <div
          style={{
            background: "linear-gradient(160deg, #0284c7 0%, #1e3a8a 100%)",
            color: "#ffffff",
            padding: "2rem 1.5rem",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div>
            <div style={{ fontSize: "0.72rem", letterSpacing: "0.08em", textTransform: "uppercase", color: "#bae6fd", marginBottom: "0.5rem" }}>
              CLASS {userClass.toUpperCase()}{user.stream ? ` • ${user.stream.toUpperCase()}` : ""}
            </div>
            <h2 style={{ margin: 0, fontSize: "1.65rem", fontWeight: 700, lineHeight: 1.2 }}>
              Welcome back
            </h2>
            <div style={{ width: "36px", height: "3px", background: "#f59e0b", marginTop: "0.75rem", borderRadius: "2px" }} />
            <p style={{ marginTop: "1rem", fontSize: "0.88rem", color: "#e0f2fe", lineHeight: 1.5 }}>
              Select a subject to practice full board papers or drill down topic wise.
            </p>
            {isAdmin && (
              <div style={{ marginTop: "1rem" }}>
                <label style={{ display: "block", fontSize: "0.7rem", color: "#bae6fd", textTransform: "uppercase", marginBottom: "0.3rem" }}>
                  Admin Class View
                </label>
                <select
                  value={adminClassFilter}
                  onChange={(e) => {
                    setAdminClassFilter(e.target.value);
                    setSelectedSubject(null);
                  }}
                  style={{
                    width: "100%",
                    padding: "0.45rem 0.6rem",
                    borderRadius: "8px",
                    border: "1px solid rgba(255,255,255,0.25)",
                    background: "#0f172a",
                    color: "#ffffff",
                    fontSize: "0.85rem",
                  }}
                >
                  <option value="All">All Classes</option>
                  <option value="10th">Class 10th</option>
                  <option value="11th">Class 11th</option>
                  <option value="12th">Class 12th</option>
                </select>
              </div>
            )}
          </div>

          <div
            style={{
              background: "rgba(15, 23, 42, 0.28)",
              borderRadius: "12px",
              padding: "1rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginTop: "2rem",
              border: "1px solid rgba(255,255,255,0.12)",
            }}
          >
            <div>
              <div style={{ fontSize: "0.7rem", color: "#bae6fd", textTransform: "uppercase" }}>
                {subjects.filter((s) => s.questions.length > 0).length} ACTIVE SUBJECTS
              </div>
              <div style={{ fontSize: "1.25rem", fontWeight: 700 }}>{totalQuestions} Questions</div>
            </div>
            <Layers size={24} color="#bae6fd" />
          </div>
        </div>

        {/* Right Subject List Panel */}
        <div style={{ padding: "2rem", display: "flex", flexDirection: "column", gap: "0.9rem", justifyContent: "center" }}>
          {subjects.filter((s) => s.questions.length > 0).length === 0 ? (
            <div style={{ textAlign: "center", padding: "2rem 1rem", color: "#94a3b8" }}>
              <div style={{ fontSize: "1.1rem", fontWeight: 600, color: "#e2e8f0", marginBottom: "0.4rem" }}>
                No papers uploaded for Class {userClass} yet
              </div>
              <div style={{ fontSize: "0.88rem" }}>
                Once an Admin uploads papers for Class {userClass}, they will appear here.
              </div>
            </div>
          ) : (
            subjects
              .filter((s) => s.questions.length > 0)
              .map((subj) => {
            const Icon = subj.icon;
            return (
              <div
                key={subj.id}
                onClick={() => setSelectedSubject(subj.id)}
                style={{
                  border: "1px solid #1e293b",
                  borderRadius: "12px",
                  padding: "1rem 1.25rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  background: "#1e293b",
                  cursor: "pointer",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "0.9rem" }}>
                  <div
                    style={{
                      width: "40px",
                      height: "40px",
                      borderRadius: "10px",
                      background: "rgba(99, 102, 241, 0.15)",
                      color: subj.accent,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Icon size={20} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: "1.05rem", color: "#f8fafc" }}>{subj.name}</div>
                    <div style={{ fontSize: "0.82rem", color: "#94a3b8" }}>
                      {subj.papersCount} Paper • {subj.questions.length} Questions
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <button
                    type="button"
                    className="btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedSubject(subj.id);
                    }}
                    style={{ background: "#0f172a", color: "#e2e8f0", border: "1px solid #334155" }}
                  >
                    Papers ({subj.papersCount})
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedSubject(subj.id);
                    }}
                  >
                    Open →
                  </button>
                </div>
              </div>
            );
          })
          )}
        </div>
      </div>
    </div>
  );
}
