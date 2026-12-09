import React, { useEffect, useMemo, useState } from "react";
import { renderMathText } from "../utils/renderMarkdownText";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { api } from "../api/client";
import QuestionPanel from "../components/QuestionPanel";
import AnswerTable from "../components/AnswerTable";
import OptionsPanel from "../components/OptionsPanel";
import McqWorkspace from "../components/McqWorkspace";
import QuestionNavigator from "../components/QuestionNavigator";

function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function PracticePage({ questionId, onBack, onSelectQuestion }) {
  const [question, setQuestion] = useState(null);
  const [shuffledOptions, setShuffledOptions] = useState([]);
  const [placedAnswers, setPlacedAnswers] = useState({});
  const [selectedOptionId, setSelectedOptionId] = useState(null);
  const [activeDragOption, setActiveDragOption] = useState(null);
  const [submitResult, setSubmitResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [seqNum, setSeqNum] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    })
  );

  useEffect(() => {
    if (!question) return;
    const isAccountancy =
      !question.question_code?.startsWith("ENG-") &&
      !question.question_code?.startsWith("MATH-") &&
      !question.question_code?.startsWith("SCI10-");
    if (!isAccountancy) {
      setSeqNum(null);
      return;
    }
    let active = true;
    fetch("/api/questions")
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => {
        if (!active) return;
        const accList = list.filter(
          (q) =>
            !q.question_code?.startsWith("ENG-") &&
            !q.question_code?.startsWith("MATH-") &&
            !q.question_code?.startsWith("SCI10-")
        );
        const mcqs = accList.filter((q) => q.question_type === "mcq" || q.question_type === "case_mcq");
        const tabular = accList.filter(
          (q) => q.question_type !== "mcq" && q.question_type !== "case_mcq" && q.question_data?.layout !== "formula"
        );
        const numerical = accList.filter(
          (q) => q.question_type !== "mcq" && q.question_type !== "case_mcq" && q.question_data?.layout === "formula"
        );
        const ordered = [...mcqs, ...tabular, ...numerical];
        const idx = ordered.findIndex((q) => q.id === question.id);
        setSeqNum(idx >= 0 ? idx + 1 : null);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [question]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setPlacedAnswers({});
    setSubmitResult(null);
    setSelectedOptionId(null);

    api
      .getQuestion(questionId)
      .then((data) => {
        if (!active) return;
        setQuestion(data);
        setShuffledOptions(shuffleArray(data.options || []));
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Failed to load question");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [questionId]);

  const optionById = useMemo(() => {
    const map = {};
    if (question?.options) {
      for (const opt of question.options) {
        map[opt.id] = opt;
      }
    }
    return map;
  }, [question]);

  const totalDropzones = useMemo(() => {
    if (!question?.tables) return 0;
    return question.tables.reduce(
      (tblSum, tbl) =>
        tblSum +
        tbl.rows.reduce(
          (rowSum, row) =>
            rowSum + row.cells.filter((c) => c.cell_mode === "dropzone").length,
          0
        ),
      0
    );
  }, [question]);

  const usedCounts = useMemo(() => {
    const counts = {};
    for (const optId of Object.values(placedAnswers)) {
      counts[optId] = (counts[optId] || 0) + 1;
    }
    return counts;
  }, [placedAnswers]);

  const feedbackByCellId = useMemo(() => {
    const map = {};
    if (submitResult?.feedback) {
      for (const fb of submitResult.feedback) {
        map[fb.cell_id] = fb;
      }
    }
    return map;
  }, [submitResult]);

  const placeOptionInCell = (cellId, optionId) => {
    const option = optionById[optionId];
    if (!option) return;

    setPlacedAnswers((prev) => {
      const currentCellOption = prev[cellId];
      let usedElsewhere = 0;
      for (const [cid, oid] of Object.entries(prev)) {
        if (Number(cid) !== cellId && oid === optionId) {
          usedElsewhere += 1;
        }
      }
      if (usedElsewhere >= option.quantity && currentCellOption !== optionId) {
        return prev;
      }
      return { ...prev, [cellId]: optionId };
    });
    setSubmitResult(null);
  };

  const handleDragStart = (event) => {
    setActiveDragOption(event.active?.data?.current?.option || null);
  };

  const handleDragEnd = (event) => {
    setActiveDragOption(null);
    const draggedOption = event.active?.data?.current?.option;
    const targetCellId = event.over?.data?.current?.cellId;
    if (draggedOption && targetCellId) {
      placeOptionInCell(targetCellId, draggedOption.id);
      setSelectedOptionId(null);
    }
  };

  const handleCellClick = (cellId) => {
    if (!selectedOptionId) return;
    placeOptionInCell(cellId, selectedOptionId);
    setSelectedOptionId(null);
  };

  const handleClearCell = (cellId) => {
    setPlacedAnswers((prev) => {
      const next = { ...prev };
      delete next[cellId];
      return next;
    });
    setSubmitResult(null);
  };

  const handleReset = () => {
    setPlacedAnswers({});
    setSubmitResult(null);
    setSelectedOptionId(null);
  };

  const handleSubmit = async () => {
    if (!question) return;
    setSubmitting(true);
    setError("");
    try {
      const result = await api.submitAttempt(question.id, placedAnswers);
      setSubmitResult(result);
    } catch (err) {
      setError(err.message || "Failed to grade answers");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="panel-card">Loading question...</div>;
  }

  if (error && !question) {
    return (
      <div className="panel-card">
        <div className="error-box">{error}</div>
        <button type="button" className="btn" onClick={onBack}>
          Back to Questions
        </button>
      </div>
    );
  }

  if (!question) return null;

  const handleNext = async () => {
    try {
      const res = await fetch("/api/questions");
      if (!res.ok) return;
      let list = await res.json();
      const isAccountancy =
        !question.question_code?.startsWith("ENG-") &&
        !question.question_code?.startsWith("MATH-") &&
        !question.question_code?.startsWith("SCI10-");
      if (isAccountancy) {
        const accList = list.filter(
          (q) =>
            !q.question_code?.startsWith("ENG-") &&
            !q.question_code?.startsWith("MATH-") &&
            !q.question_code?.startsWith("SCI10-")
        );
        const mcqs = accList.filter((q) => q.question_type === "mcq" || q.question_type === "case_mcq");
        const tabular = accList.filter(
          (q) => q.question_type !== "mcq" && q.question_type !== "case_mcq" && q.question_data?.layout !== "formula"
        );
        const numerical = accList.filter(
          (q) => q.question_type !== "mcq" && q.question_type !== "case_mcq" && q.question_data?.layout === "formula"
        );
        list = [...mcqs, ...tabular, ...numerical];
      }
      const idx = list.findIndex((q) => q.id === question.id);
      if (idx >= 0 && idx + 1 < list.length) {
        const nextId = list[idx + 1].id;
        if (onSelectQuestion) {
          onSelectQuestion(nextId);
        }
      }
    } catch {
      // ignore
    }
  };

  if (question.question_type === "mcq" || question.question_type === "case_mcq") {
    return (
      <div>
        <QuestionNavigator currentQuestionId={question.id} onSelectQuestion={onSelectQuestion} />
        {error && <div className="error-box">{error}</div>}
        <McqWorkspace
          question={question}
          seqNum={seqNum}
          selectedChoices={placedAnswers}
          submitResult={submitResult}
          submitting={submitting}
          onSelectChoice={(itemId, choiceId) => {
            setPlacedAnswers((prev) => ({ ...prev, [itemId]: choiceId }));
            setSubmitResult(null);
          }}
          onReset={handleReset}
          onSubmit={handleSubmit}
          onBack={onBack}
          onNext={handleNext}
        />
      </div>
    );
  }

  return (
    <div>
      <QuestionNavigator currentQuestionId={question.id} onSelectQuestion={onSelectQuestion} />
      {error && <div className="error-box">{error}</div>}

      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="workspace-grid">
          <QuestionPanel
            question={question}
            seqNum={seqNum}
            filledCount={Object.keys(placedAnswers).length}
            onNext={handleNext}
            totalDropzones={totalDropzones}
            onBack={onBack}
          />

          <AnswerTable
            question={question}
            optionById={optionById}
            placedAnswers={placedAnswers}
            feedbackByCellId={feedbackByCellId}
            selectedOptionId={selectedOptionId}
            submitResult={submitResult}
            submitting={submitting}
            onCellClick={handleCellClick}
            onClearCell={handleClearCell}
            onReset={handleReset}
            onSubmit={handleSubmit}
          />

          <OptionsPanel
            options={shuffledOptions}
            usedCounts={usedCounts}
            selectedOptionId={selectedOptionId}
            onSelectOption={setSelectedOptionId}
            onShuffle={() => setShuffledOptions((prev) => shuffleArray(prev))}
          />
        </div>

        <DragOverlay>
          {activeDragOption ? (
            <div className="option-chip option-chip-overlay">
              <span>{renderMathText(activeDragOption.option_text)}</span>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
