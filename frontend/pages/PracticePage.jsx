import React, { useEffect, useMemo, useState } from "react";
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

function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function PracticePage({ questionId, onBack }) {
  const [question, setQuestion] = useState(null);
  const [shuffledOptions, setShuffledOptions] = useState([]);
  const [placedAnswers, setPlacedAnswers] = useState({});
  const [selectedOptionId, setSelectedOptionId] = useState(null);
  const [activeDragOption, setActiveDragOption] = useState(null);
  const [submitResult, setSubmitResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    })
  );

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
        setShuffledOptions(shuffleArray(data.options));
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
    if (question) {
      for (const opt of question.options) {
        map[opt.id] = opt;
      }
    }
    return map;
  }, [question]);

  const totalDropzones = useMemo(() => {
    if (!question) return 0;
    return question.rows.reduce(
      (sum, row) =>
        sum + row.cells.filter((c) => c.cell_mode === "dropzone").length,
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
      // Count usage excluding the target cell if it will be overwritten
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

  return (
    <div>
      {error && <div className="error-box">{error}</div>}

      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="workspace-grid">
          <QuestionPanel
            question={question}
            filledCount={Object.keys(placedAnswers).length}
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
              <span>{activeDragOption.option_text}</span>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
