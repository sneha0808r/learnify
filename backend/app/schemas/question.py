from datetime import datetime
from typing import Any, Literal
from pydantic import BaseModel, ConfigDict, Field


QuestionType = Literal["mcq", "case_mcq", "table_dnd", "steps_fill", "subjective"]
OptionType = Literal["particular", "amount", "date", "text"]
TableKind = Literal["journal", "ledger", "statement", "classification"]
RowType = Literal["debit", "credit", "narration", "total", "standard"]
CellMode = Literal["static", "dropzone", "empty"]


# ---------- Public Read Schemas (Answer key hidden) ----------

class McqChoicePublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    choice_label: str
    choice_text: str
    choice_table_json: dict[str, Any] | None = None
    display_order: int


class McqItemPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    item_order: int
    item_label: str | None = None
    prompt_text: str | None = None
    choices: list[McqChoicePublic]


class OptionPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    option_text: str
    option_type: OptionType
    quantity: int
    display_order: int


class CellPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    col_index: int
    cell_mode: CellMode
    static_text: str | None = None


class RowPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    row_order: int
    entry_group: int
    row_type: RowType
    cells: list[CellPublic]


class TablePublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    table_order: int
    table_title: str
    table_subtitle: str | None = None
    table_headers: list[str]
    table_kind: TableKind
    rows: list[RowPublic]


class QuestionSummary(BaseModel):
    id: int
    question_number: int = 1
    question_code: str
    topic: str | None = None
    question_type: QuestionType
    question_text: str
    table_title: str | None = None
    item_count: int
    created_at: datetime


class QuestionDetail(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    question_number: int = 1
    question_code: str
    topic: str | None = None
    question_type: QuestionType
    question_text: str
    question_data: dict[str, Any] | None = None
    options: list[OptionPublic] = []
    tables: list[TablePublic] = []
    mcq_items: list[McqItemPublic] = []


# ---------- Admin Creation Schemas ----------

class McqChoiceCreate(BaseModel):
    choice_label: str = Field(..., min_length=1, max_length=10)
    choice_text: str = Field(..., min_length=1)
    choice_table_json: dict[str, Any] | None = None
    is_correct: bool = False


class McqItemCreate(BaseModel):
    item_order: int = Field(default=1, ge=1)
    item_label: str | None = None
    prompt_text: str | None = None
    explanation: str | None = None
    choices: list[McqChoiceCreate] = Field(..., min_length=2)


class OptionCreate(BaseModel):
    key: str = Field(..., description="Client-side reference key matched by cells")
    option_text: str = Field(..., min_length=1, max_length=255)
    option_type: OptionType = "text"
    is_distractor: bool = False
    quantity: int = Field(default=1, ge=1)


class CellCreate(BaseModel):
    col_index: int = Field(..., ge=0)
    cell_mode: CellMode = "empty"
    static_text: str | None = None
    correct_option_key: str | None = None


class RowCreate(BaseModel):
    row_order: int = Field(..., ge=1)
    entry_group: int = Field(default=1, ge=1)
    row_type: RowType = "standard"
    cells: list[CellCreate]


class TableCreate(BaseModel):
    table_order: int = Field(default=1, ge=1)
    table_title: str = Field(..., min_length=1, max_length=255)
    table_subtitle: str | None = None
    table_headers: list[str] = Field(..., min_length=1)
    table_kind: TableKind = "journal"
    rows: list[RowCreate]


class QuestionCreate(BaseModel):
    question_code: str = Field(..., min_length=1, max_length=50)
    topic: str | None = None
    question_type: QuestionType = "table_dnd"
    question_text: str = Field(..., min_length=1)
    question_data: dict[str, Any] | None = None
    options: list[OptionCreate] = []
    tables: list[TableCreate] = []
    mcq_items: list[McqItemCreate] = []


# ---------- Submission & Grading Schemas ----------

class SubmitAttemptRequest(BaseModel):
    user_name: str | None = "Student"
    answers: dict[int, int] = Field(
        default_factory=dict,
        description="table_dnd: {cell_id: option_id}; mcq/case_mcq: {mcq_item_id: choice_id}",
    )


class CellFeedback(BaseModel):
    cell_id: int
    submitted_option_id: int | None
    is_correct: bool
    expected_option_text: str | None


class McqFeedback(BaseModel):
    mcq_item_id: int
    submitted_choice_id: int | None
    correct_choice_id: int | None
    correct_choice_label: str | None
    is_correct: bool
    explanation: str | None = None


class SubmitAttemptResponse(BaseModel):
    attempt_id: int
    question_id: int
    question_type: QuestionType
    score: int
    max_score: int
    is_correct: bool
    feedback: list[CellFeedback] = []
    mcq_feedback: list[McqFeedback] = []


class AttemptHistoryItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    question_id: int
    user_name: str | None
    score: int
    max_score: int
    is_correct: bool
    submitted_at: datetime
