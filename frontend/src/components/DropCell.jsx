import React from "react";
import { renderMathText } from "../utils/renderMarkdownText";
import { useDroppable } from "@dnd-kit/core";
import { X } from "lucide-react";

export default function DropCell({
  cell,
  placedOption,
  feedback,
  hasSelectedOption,
  onCellClick,
  onClearCell,
}) {
  const { isOver, setNodeRef } = useDroppable({
    id: `cell-${cell.id}`,
    data: { cellId: cell.id },
  });

  let statusClass = "";
  if (feedback) {
    statusClass = feedback.is_correct ? "drop-cell-correct" : "drop-cell-wrong";
  } else if (placedOption) {
    statusClass = "drop-cell-filled";
  }

  const classNames = [
    "drop-cell",
    statusClass,
    isOver ? "drop-cell-over" : "",
    hasSelectedOption ? "drop-cell-clickable" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div>
      <div
        ref={setNodeRef}
        className={classNames}
        onClick={() => onCellClick(cell.id)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onCellClick(cell.id);
          }
        }}
      >
        {placedOption ? (
          <>
            <span>{renderMathText(placedOption.option_text)}</span>
            <button
              type="button"
              className="clear-cell-btn"
              title="Remove option"
              onClick={(e) => {
                e.stopPropagation();
                onClearCell(cell.id);
              }}
            >
              <X size={14} />
            </button>
          </>
        ) : (
          <span className="drop-placeholder">Drop here</span>
        )}
      </div>

      {feedback && !feedback.is_correct && feedback.expected_option_text && (
        <div className="expected-hint">Ans: {renderMathText(feedback.expected_option_text)}</div>
      )}
    </div>
  );
}
