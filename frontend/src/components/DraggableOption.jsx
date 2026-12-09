import React from "react";
import { renderMathText } from "../utils/renderMarkdownText";
import { useDraggable } from "@dnd-kit/core";
import { GripVertical } from "lucide-react";

export default function DraggableOption({
  option,
  remaining,
  isSelected,
  onSelect,
}) {
  const isDisabled = remaining <= 0;

  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: `option-${option.id}`,
      data: { option },
      disabled: isDisabled,
    });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        opacity: isDragging ? 0.35 : 1,
      }
    : undefined;

  const classNames = [
    "option-chip",
    isDisabled ? "option-chip-used" : "",
    isSelected ? "option-chip-selected" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={classNames}
      onClick={() => {
        if (!isDisabled) onSelect(option.id);
      }}
      {...listeners}
      {...attributes}
    >
      <GripVertical size={14} color="#64748b" />
      <span>{renderMathText(option.option_text)}</span>
      {option.quantity > 1 && (
        <span className="qty-pill" title="Remaining uses">
          ×{remaining}
        </span>
      )}
    </div>
  );
}
