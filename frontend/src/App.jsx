import React, { useState } from "react";
import { BookOpen, List, PlusCircle, LayoutDashboard, BarChart2, LogOut, User } from "lucide-react";
import AuthPage from "./pages/AuthPage";
import DashboardPage from "./pages/DashboardPage";
import QuestionListPage from "./pages/QuestionListPage";
import PracticePage from "./pages/PracticePage";
import AdminAddPage from "./pages/AdminAddPage";
import ScorePage from "./pages/ScorePage";

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("learnify_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [view, setView] = useState("dashboard"); // 'dashboard' | 'list' | 'practice' | 'add'
  const [activeQuestionId, setActiveQuestionId] = useState(null);

  const handleLogout = () => {
    localStorage.removeItem("learnify_token");
    localStorage.removeItem("learnify_user");
    setUser(null);
    setView("dashboard");
  };

  if (!user) {
    return <AuthPage onAuthSuccess={(u) => setUser(u)} />;
  }

  const openQuestion = (id) => {
    setActiveQuestionId(id);
    setView("practice");
  };

  return (
    <div>
      <header className="navbar">
        <div
          className="brand"
          onClick={() => setView("dashboard")}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter") setView("dashboard");
          }}
        >
          <span className="brand-badge">
            <BookOpen size={18} />
          </span>
          <span>Learnif</span>
        </div>

        <nav className="nav-actions">
          <button
            type="button"
            className={`btn ${view === "dashboard" ? "btn-primary" : ""}`}
            onClick={() => setView("dashboard")}
          >
            <LayoutDashboard size={15} />
            Dashboard
          </button>
          {user.role === "admin" && (
            <button
              type="button"
              className={`btn ${view === "add" ? "btn-primary" : ""}`}
              onClick={() => setView("add")}
            >
              <PlusCircle size={15} />
              Add Question
            </button>
          )}
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.35rem",
              fontSize: "0.8rem",
              padding: "0.35rem 0.65rem",
              borderRadius: "999px",
              background: "#eef2ff",
              color: "#3730a3",
              fontWeight: 600,
            }}
          >
            <User size={13} />
            {user.username} ({user.class_division}{user.stream ? ` • ${user.stream}` : ""})
          </span>
          <button type="button" className="btn" onClick={handleLogout}>
            <LogOut size={15} />
            Sign Out
          </button>
          <button
            type="button"
            className={`btn ${view === "score" ? "btn-primary" : ""}`}
            onClick={() => setView("score")}
          >
            <BarChart2 size={15} />
            Analytics
          </button>
        </nav>
      </header>

      <main className="page-container">
        {view === "dashboard" && (
          <DashboardPage
            onStartPractice={(firstId) => openQuestion(firstId)}
            onOpenAllQuestions={() => setView("list")}
          />
        )}

        {view === "list" && (
          <QuestionListPage
            onOpenQuestion={openQuestion}
            onOpenAdd={() => setView("add")}
          />
        )}

        {view === "practice" && activeQuestionId && (
          <PracticePage
            questionId={activeQuestionId}
            onBack={() => setView("list")}
            onSelectQuestion={openQuestion}
          />
        )}

        {view === "add" && (
          <AdminAddPage
            onCreated={(newId) => openQuestion(newId)}
            onCancel={() => setView("list")}
          />
        )}

        {view === "score" && (
          <ScorePage
            onBack={() => setView("dashboard")}
            onBackToPaper={activeQuestionId ? () => setView("practice") : null}
            onOpenQuestion={openQuestion}
          />
        )}
      </main>
    </div>
  );
}
