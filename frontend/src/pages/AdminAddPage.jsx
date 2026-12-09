import React, { useState } from "react";
import { Save } from "lucide-react";
import { api } from "../api/client";

const TEMPLATE_JSON = {
  question_code: "19(a)",
  topic: "Issue of Shares",
  question_text:
    "Sun Ltd. forfeited 200 equity shares of ₹ 10 each, fully called up, held by Mohan for non-payment of final call of ₹ 3 per share. Pass the necessary journal entry.",
  table_title: "Books of Sun Ltd.",
  table_subtitle: "Journal",
  table_headers: ["Date", "Particulars", "L.F.", "Dr. Amount (₹)", "Cr. Amount (₹)"],
  options: [
    { key: "opt_share_cap", option_text: "Share Capital A/c Dr.", option_type: "particular", is_distractor: false, quantity: 1 },
    { key: "opt_forfeited", option_text: "To Share Forfeiture A/c", option_type: "particular", is_distractor: false, quantity: 1 },
    { key: "opt_final_call", option_text: "To Share Final Call A/c", option_type: "particular", is_distractor: false, quantity: 1 },
    { key: "amt_2000", option_text: "2,000", option_type: "amount", is_distractor: false, quantity: 1 },
    { key: "amt_1400", option_text: "1,400", option_type: "amount", is_distractor: false, quantity: 1 },
    { key: "amt_600", option_text: "600", option_type: "amount", is_distractor: false, quantity: 1 },
  ],
  rows: [
    {
      row_order: 1,
      entry_group: 1,
      row_type: "debit",
      cells: [
        { col_index: 0, cell_mode: "empty" },
        { col_index: 1, cell_mode: "dropzone", correct_option_key: "opt_share_cap" },
        { col_index: 2, cell_mode: "empty" },
        { col_index: 3, cell_mode: "dropzone", correct_option_key: "amt_2000" },
        { col_index: 4, cell_mode: "empty" },
      ],
    },
    {
      row_order: 2,
      entry_group: 1,
      row_type: "credit",
      cells: [
        { col_index: 0, cell_mode: "empty" },
        { col_index: 1, cell_mode: "dropzone", correct_option_key: "opt_forfeited" },
        { col_index: 2, cell_mode: "empty" },
        { col_index: 3, cell_mode: "empty" },
        { col_index: 4, cell_mode: "dropzone", correct_option_key: "amt_1400" },
      ],
    },
    {
      row_order: 3,
      entry_group: 1,
      row_type: "credit",
      cells: [
        { col_index: 0, cell_mode: "empty" },
        { col_index: 1, cell_mode: "dropzone", correct_option_key: "opt_final_call" },
        { col_index: 2, cell_mode: "empty" },
        { col_index: 3, cell_mode: "empty" },
        { col_index: 4, cell_mode: "dropzone", correct_option_key: "amt_600" },
      ],
    },
    {
      row_order: 4,
      entry_group: 1,
      row_type: "narration",
      cells: [
        { col_index: 0, cell_mode: "empty" },
        { col_index: 1, cell_mode: "static", static_text: "(Forfeiture of 200 shares for non-payment of final call)" },
        { col_index: 2, cell_mode: "empty" },
        { col_index: 3, cell_mode: "empty" },
        { col_index: 4, cell_mode: "empty" },
      ],
    },
  ],
};

export default function AdminAddPage({ onCreated, onCancel }) {
  const [jsonText, setJsonText] = useState(JSON.stringify(TEMPLATE_JSON, null, 2));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    let parsed;
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      setError("Invalid JSON syntax. Please check commas and quotes.");
      return;
    }

    setSaving(true);
    try {
      const created = await api.createQuestion(parsed);
      onCreated(created.id);
    } catch (err) {
      setError(err.message || "Failed to create question");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="panel-card admin-card">
      <div className="panel-heading">
        <span>Add Table Question to MySQL</span>
        <button type="button" className="btn" onClick={onCancel}>
          Cancel
        </button>
      </div>

      <p style={{ marginTop: 0, color: "#475569", fontSize: "0.9rem" }}>
        Edit the structured JSON below and click <strong>Save Question</strong>. FastAPI
        will insert the question, options, rows, and dropzone cells into MySQL
        automatically.
      </p>

      {error && <div className="error-box">{error}</div>}

      <form onSubmit={handleSave}>
        <textarea
          className="json-editor"
          value={jsonText}
          onChange={(e) => setJsonText(e.target.value)}
          spellCheck={false}
        />

        <div className="table-actions">
          <button type="button" className="btn" onClick={onCancel}>
            Back
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Save size={16} />
            {saving ? "Saving..." : "Save Question"}
          </button>
        </div>
      </form>
    </div>
  );
}
