from datetime import datetime
from typing import Any
from sqlalchemy import (
    JSON,
    Boolean,
    DateTime,
    Enum,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Question(Base):
    __tablename__ = "questions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    question_code: Mapped[str] = mapped_column(String(50), nullable=False)
    topic: Mapped[str | None] = mapped_column(String(100), nullable=True)
    question_type: Mapped[str] = mapped_column(
        Enum("mcq", "case_mcq", "table_dnd", "steps_fill", "subjective", name="question_type_enum"),
        nullable=False,
        default="table_dnd",
    )
    question_text: Mapped[str] = mapped_column(Text, nullable=False)
    question_data: Mapped[dict[str, Any] | None] = mapped_column(JSON, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime, server_default=func.current_timestamp(), nullable=False
    )

    mcq_items: Mapped[list["McqItem"]] = relationship(
        "McqItem",
        back_populates="question",
        cascade="all, delete-orphan",
        order_by="McqItem.item_order",
    )
    options: Mapped[list["QuestionOption"]] = relationship(
        "QuestionOption",
        back_populates="question",
        cascade="all, delete-orphan",
        order_by="QuestionOption.display_order",
    )
    tables: Mapped[list["AnswerTable"]] = relationship(
        "AnswerTable",
        back_populates="question",
        cascade="all, delete-orphan",
        order_by="AnswerTable.table_order",
    )
    attempts: Mapped[list["UserAttempt"]] = relationship(
        "UserAttempt",
        back_populates="question",
        cascade="all, delete-orphan",
        order_by="UserAttempt.submitted_at.desc()",
    )


class McqItem(Base):
    __tablename__ = "mcq_items"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    question_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("questions.id", ondelete="CASCADE"), nullable=False
    )
    item_order: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    item_label: Mapped[str | None] = mapped_column(String(20), nullable=True)
    prompt_text: Mapped[str | None] = mapped_column(Text, nullable=True)
    explanation: Mapped[str | None] = mapped_column(Text, nullable=True)

    question: Mapped["Question"] = relationship("Question", back_populates="mcq_items")
    choices: Mapped[list["McqChoice"]] = relationship(
        "McqChoice",
        back_populates="mcq_item",
        cascade="all, delete-orphan",
        order_by="McqChoice.display_order",
    )


class McqChoice(Base):
    __tablename__ = "mcq_choices"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    mcq_item_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("mcq_items.id", ondelete="CASCADE"), nullable=False
    )
    choice_label: Mapped[str] = mapped_column(String(10), nullable=False)
    choice_text: Mapped[str] = mapped_column(Text, nullable=False)
    choice_table_json: Mapped[dict[str, Any] | None] = mapped_column(JSON, nullable=True)
    is_correct: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    display_order: Mapped[int] = mapped_column(Integer, nullable=False, default=0)

    mcq_item: Mapped["McqItem"] = relationship("McqItem", back_populates="choices")


class QuestionOption(Base):
    __tablename__ = "question_options"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    question_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("questions.id", ondelete="CASCADE"), nullable=False
    )
    option_text: Mapped[str] = mapped_column(String(255), nullable=False)
    option_type: Mapped[str] = mapped_column(
        Enum("particular", "amount", "date", "text", name="option_type_enum"),
        nullable=False,
        default="text",
    )
    is_distractor: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    quantity: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    display_order: Mapped[int] = mapped_column(Integer, nullable=False, default=0)

    question: Mapped["Question"] = relationship("Question", back_populates="options")


class AnswerTable(Base):
    __tablename__ = "answer_tables"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    question_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("questions.id", ondelete="CASCADE"), nullable=False
    )
    table_order: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    table_title: Mapped[str] = mapped_column(String(255), nullable=False)
    table_subtitle: Mapped[str | None] = mapped_column(String(255), nullable=True)
    table_headers: Mapped[list[str]] = mapped_column(JSON, nullable=False)
    table_kind: Mapped[str] = mapped_column(
        Enum("journal", "ledger", "statement", "classification", name="table_kind_enum"),
        nullable=False,
        default="journal",
    )

    question: Mapped["Question"] = relationship("Question", back_populates="tables")
    rows: Mapped[list["AnswerRow"]] = relationship(
        "AnswerRow",
        back_populates="table",
        cascade="all, delete-orphan",
        order_by="AnswerRow.row_order",
    )


class AnswerRow(Base):
    __tablename__ = "answer_rows"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    table_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("answer_tables.id", ondelete="CASCADE"), nullable=False
    )
    row_order: Mapped[int] = mapped_column(Integer, nullable=False)
    entry_group: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    row_type: Mapped[str] = mapped_column(
        Enum("debit", "credit", "narration", "total", "standard", name="row_type_enum"),
        nullable=False,
        default="standard",
    )

    table: Mapped["AnswerTable"] = relationship("AnswerTable", back_populates="rows")
    cells: Mapped[list["AnswerCell"]] = relationship(
        "AnswerCell",
        back_populates="row",
        cascade="all, delete-orphan",
        order_by="AnswerCell.col_index",
    )


class AnswerCell(Base):
    __tablename__ = "answer_cells"
    __table_args__ = (UniqueConstraint("row_id", "col_index", name="uq_row_col"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    row_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("answer_rows.id", ondelete="CASCADE"), nullable=False
    )
    col_index: Mapped[int] = mapped_column(Integer, nullable=False)
    cell_mode: Mapped[str] = mapped_column(
        Enum("static", "dropzone", "empty", name="cell_mode_enum"),
        nullable=False,
        default="empty",
    )
    static_text: Mapped[str | None] = mapped_column(String(255), nullable=True)
    correct_option_id: Mapped[int | None] = mapped_column(
        Integer, ForeignKey("question_options.id", ondelete="SET NULL"), nullable=True
    )

    row: Mapped["AnswerRow"] = relationship("AnswerRow", back_populates="cells")
    correct_option: Mapped["QuestionOption | None"] = relationship(
        "QuestionOption", foreign_keys=[correct_option_id]
    )


class UserAttempt(Base):
    __tablename__ = "user_attempts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    question_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("questions.id", ondelete="CASCADE"), nullable=False
    )
    user_name: Mapped[str | None] = mapped_column(String(100), nullable=True)
    submitted_answers: Mapped[dict[str, int]] = mapped_column(JSON, nullable=False)
    score: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    max_score: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    is_correct: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    submitted_at: Mapped[datetime] = mapped_column(
        DateTime, server_default=func.current_timestamp(), nullable=False
    )

    question: Mapped["Question"] = relationship("Question", back_populates="attempts")
