import React from "react";
import { Shuffle } from "lucide-react";
import DraggableOption from "./DraggableOption";

const GROUP_LABELS = [
  { key: "particular", label: "Particulars" },
  { key: "amount", label: "Amounts (₹)" },
  { key: "date", label: "Dates" },
  { key: "text", label: "Other Options" },
];

export default function OptionsPanel({
  options,
  usedCounts,
  selectedOptionId,
  onSelectOption,
  onShuffle,
}) {
  return (
    <aside className="panel-card">
      <div className="panel-heading">
        <span>Options</span>
        <button type="button" className="btn" onClick={onShuffle}>
          <Shuffle size={14} />
          Shuffle
        </button>
      </div>

      {GROUP_LABELS.map(({ key, label }) => {
        const groupOpts = options.filter((o) => o.option_type === key);
        if (groupOpts.length === 0) return null;

        return (
          <div key={key} className="options-group">
            <div className="options-group-title">{label}</div>
            <div className="options-list">
              {groupOpts.map((option) => {
                const used = usedCounts[option.id] || 0;
                const remaining = Math.max(0, option.quantity - used);
                return (
                  <DraggableOption
                    key={option.id}
                    option={option}
                    remaining={remaining}
                    isSelected={selectedOptionId === option.id}
                    onSelect={(id) =>
                      onSelectOption(selectedOptionId === id ? null : id)
                    }
                  />
                );
              })}
            </div>
          </div>
        );
      })}
    </aside>
  );
}
