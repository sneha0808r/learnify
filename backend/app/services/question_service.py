from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload

from app.models.question import (
    AnswerCell,
    AnswerRow,
    AnswerTable,
    McqChoice,
    McqItem,
    Question,
    QuestionOption,
)
from app.schemas.question import QuestionCreate, QuestionSummary


def get_question_or_404(db: Session, question_id: int) -> Question:
    """Load a full question with its tables/options or MCQ items, or raise 404."""
    stmt = (
        select(Question)
        .where(Question.id == question_id)
        .options(
            joinedload(Question.options),
            joinedload(Question.tables)
            .joinedload(AnswerTable.rows)
            .joinedload(AnswerRow.cells),
            joinedload(Question.mcq_items).joinedload(McqItem.choices),
        )
    )
    question = db.execute(stmt).unique().scalar_one_or_none()
    if not question:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Question {question_id} not found",
        )
    q_num = db.scalar(select(func.count(Question.id)).where(Question.id <= question_id)) or 1
    question.question_number = q_num
    return question


def list_questions(db: Session) -> list[QuestionSummary]:
    """Return summary metadata for all questions."""
    stmt = (
        select(Question)
        .options(
            joinedload(Question.tables)
            .joinedload(AnswerTable.rows)
            .joinedload(AnswerRow.cells),
            joinedload(Question.mcq_items),
        )
        .order_by(Question.id.asc())
    )
    questions = db.execute(stmt).unique().scalars().all()

    summaries: list[QuestionSummary] = []
    for idx, q in enumerate(questions, start=1):
        if q.question_type in ("mcq", "case_mcq"):
            item_count = len(q.mcq_items)
            table_title = None
        else:
            item_count = sum(
                1
                for tbl in q.tables
                for row in tbl.rows
                for cell in row.cells
                if cell.cell_mode == "dropzone"
            )
            table_title = q.tables[0].table_title if q.tables else None

        summaries.append(
            QuestionSummary(
                id=q.id,
                question_number=idx,
                question_code=q.question_code,
                topic=q.topic,
                question_type=q.question_type,
                question_text=q.question_text,
                table_title=table_title,
                item_count=item_count,
                created_at=q.created_at,
            )
        )
    return summaries


def create_question(db: Session, payload: QuestionCreate) -> Question:
    """Create either an MCQ/Case-Study question or a Multi-Table DND question."""
    question = Question(
        question_code=payload.question_code,
        topic=payload.topic,
        question_type=payload.question_type,
        question_text=payload.question_text,
        question_data=payload.question_data,
    )
    db.add(question)
    db.flush()

    if payload.question_type in ("mcq", "case_mcq"):
        if not payload.mcq_items:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="mcq_items is required for mcq/case_mcq questions",
            )
        for item_data in payload.mcq_items:
            if not any(c.is_correct for c in item_data.choices):
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"MCQ item {item_data.item_order} must have at least one correct choice",
                )
            db_item = McqItem(
                question_id=question.id,
                item_order=item_data.item_order,
                item_label=item_data.item_label,
                prompt_text=item_data.prompt_text,
                explanation=item_data.explanation,
            )
            db.add(db_item)
            db.flush()

            for idx, choice_data in enumerate(item_data.choices, start=1):
                db.add(
                    McqChoice(
                        mcq_item_id=db_item.id,
                        choice_label=choice_data.choice_label,
                        choice_text=choice_data.choice_text,
                        choice_table_json=choice_data.choice_table_json,
                        is_correct=choice_data.is_correct,
                        display_order=idx,
                    )
                )
    else:
        option_keys = {opt.key for opt in payload.options}
        if len(option_keys) != len(payload.options):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Option keys must be unique within a question",
            )

        for tbl in payload.tables:
            for row in tbl.rows:
                for cell in row.cells:
                    if cell.cell_mode == "dropzone":
                        if not cell.correct_option_key or cell.correct_option_key not in option_keys:
                            raise HTTPException(
                                status_code=status.HTTP_400_BAD_REQUEST,
                                detail=(
                                    f"Table '{tbl.table_title}', Row {row.row_order}, col {cell.col_index}: "
                                    f"unknown correct_option_key '{cell.correct_option_key}'"
                                ),
                            )

        key_to_option_id: dict[str, int] = {}
        for idx, opt in enumerate(payload.options, start=1):
            db_opt = QuestionOption(
                question_id=question.id,
                option_text=opt.option_text,
                option_type=opt.option_type,
                is_distractor=opt.is_distractor,
                quantity=opt.quantity,
                display_order=idx,
            )
            db.add(db_opt)
            db.flush()
            key_to_option_id[opt.key] = db_opt.id

        for tbl_data in payload.tables:
            db_tbl = AnswerTable(
                question_id=question.id,
                table_order=tbl_data.table_order,
                table_title=tbl_data.table_title,
                table_subtitle=tbl_data.table_subtitle,
                table_headers=tbl_data.table_headers,
                table_kind=tbl_data.table_kind,
            )
            db.add(db_tbl)
            db.flush()

            for row_data in tbl_data.rows:
                db_row = AnswerRow(
                    table_id=db_tbl.id,
                    row_order=row_data.row_order,
                    entry_group=row_data.entry_group,
                    row_type=row_data.row_type,
                )
                db.add(db_row)
                db.flush()

                for cell_data in row_data.cells:
                    correct_opt_id = (
                        key_to_option_id[cell_data.correct_option_key]
                        if cell_data.cell_mode == "dropzone" and cell_data.correct_option_key
                        else None
                    )
                    db.add(
                        AnswerCell(
                            row_id=db_row.id,
                            col_index=cell_data.col_index,
                            cell_mode=cell_data.cell_mode,
                            static_text=cell_data.static_text if cell_data.cell_mode == "static" else None,
                            correct_option_id=correct_opt_id,
                        )
                    )

    db.commit()
    return get_question_or_404(db, question.id)


def delete_question(db: Session, question_id: int) -> None:
    """Delete a question and all related records."""
    question = db.get(Question, question_id)
    if not question:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Question {question_id} not found",
        )
    db.delete(question)
    db.commit()
