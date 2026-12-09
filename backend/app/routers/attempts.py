import re
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.routers.auth import require_admin
from app.models.question import AnswerCell, AnswerRow, AnswerTable, Question, QuestionOption, UserAttempt
from app.schemas.question import (
    AttemptHistoryItem,
    SubmitAttemptRequest,
    SubmitAttemptResponse,
)
from app.services import grading_service

router = APIRouter(prefix="/questions", tags=["Attempts"])


@router.get("/attempts/summary")
def get_attempts_summary(db: Session = Depends(get_db)) -> dict:
    """Return attempted question count, total score, and latest attempt per question ordered by question number."""
    q_ids = db.scalars(select(Question.id).order_by(Question.id.asc())).all()
    q_num_map = {qid: idx for idx, qid in enumerate(q_ids, start=1)}

    stmt = (
        select(UserAttempt, Question.question_code)
        .join(Question, UserAttempt.question_id == Question.id)
        .order_by(UserAttempt.submitted_at.desc())
    )
    rows = db.execute(stmt).all()

    latest_by_question: dict[int, tuple[UserAttempt, str]] = {}
    for attempt, q_code in rows:
        if attempt.question_id not in latest_by_question:
            latest_by_question[attempt.question_id] = (attempt, q_code)

    ordered_attempts = sorted(
        [
            {
                "id": attempt.id,
                "question_id": attempt.question_id,
                "question_number": q_num_map.get(attempt.question_id, 0),
                "question_code": q_code,
                "score": attempt.score,
                "max_score": attempt.max_score,
                "is_correct": attempt.is_correct,
                "submitted_at": attempt.submitted_at,
            }
            for attempt, q_code in latest_by_question.values()
        ],
        key=lambda x: x["question_number"],
    )

    total_score = sum(a.score for a, _ in latest_by_question.values())
    total_max_score = sum(a.max_score for a, _ in latest_by_question.values())

    return {
        "attempted_count": len(latest_by_question),
        "total_score": total_score,
        "total_max_score": total_max_score,
        "recent_attempts": ordered_attempts,
    }


@router.post("/{question_id}/submit", response_model=SubmitAttemptResponse)
def submit_attempt(
    question_id: int,
    payload: SubmitAttemptRequest,
    db: Session = Depends(get_db),
) -> SubmitAttemptResponse:
    """Grade the user's dropped table answers and record the attempt."""
    return grading_service.grade_and_save_attempt(db, question_id, payload)


@router.get("/{question_id}/attempts", response_model=list[AttemptHistoryItem])
def get_attempts(
    question_id: int,
    db: Session = Depends(get_db),
) -> list[AttemptHistoryItem]:
    """List recent submission history for a question."""
    return grading_service.list_question_attempts(db, question_id)


@router.get("/{question_id}/solution")
def get_solution(
    question_id: int,
    db: Session = Depends(get_db),
) -> dict:
    """Return the correct answer(s) / marking scheme solution for a question."""
    question = db.get(Question, question_id)
    if not question:
        raise HTTPException(status_code=404, detail="Question not found")

    mcq_solutions = []
    for item in question.mcq_items:
        for choice in item.choices:
            if choice.is_correct:
                mcq_solutions.append(
                    {
                        "item_label": item.item_label,
                        "choice_label": choice.choice_label,
                        "choice_text": choice.choice_text,
                    }
                )

    q_data = question.question_data or {}
    opt_by_id = {opt.id: opt.option_text for opt in question.options}
    table_solutions = []
    for tbl in question.tables:
        tbl_rows = []
        for row in tbl.rows:
            row_cells = []
            for cell in row.cells:
                text = cell.static_text or (opt_by_id.get(cell.correct_option_id) if cell.correct_option_id else "") or ""
                row_cells.append(text)
            tbl_rows.append(row_cells)
        table_solutions.append(
            {
                "table_title": tbl.table_title,
                "table_subtitle": tbl.table_subtitle,
                "table_headers": tbl.table_headers,
                "rows": tbl_rows,
            }
        )

    return {
        "question_id": question.id,
        "question_type": question.question_type,
        "mcq_solutions": mcq_solutions,
        "table_solutions": table_solutions,
        "marking_scheme_raw": q_data.get("marking_scheme_raw", ""),
    }


class EditableTablePayload(BaseModel):
    table_title: str = "Answer Sheet"
    table_subtitle: str = ""
    table_headers: list[str]
    rows: list[list[str]]


class UpdateTablesRequest(BaseModel):
    tables: list[EditableTablePayload]


@router.post("/{question_id}/tables")
def update_question_tables(
    question_id: int,
    payload: UpdateTablesRequest,
    db: Session = Depends(get_db),
    _: dict = Depends(require_admin),
) -> dict:
    """Rebuild answer_tables, answer_rows, answer_cells, and question_options from edited View Answer tables."""
    question = db.get(Question, question_id)
    if not question:
        raise HTTPException(status_code=404, detail="Question not found")

    db.query(QuestionOption).filter(QuestionOption.question_id == question_id).delete()
    db.query(AnswerTable).filter(AnswerTable.question_id == question_id).delete()
    db.flush()

    opt_map: dict[str, QuestionOption] = {}

    for tbl_in in payload.tables:
        headers = [h.strip() for h in tbl_in.table_headers]
        tbl = AnswerTable(
            question_id=question_id,
            table_title=tbl_in.table_title or "Answer Sheet",
            table_subtitle=tbl_in.table_subtitle or f"Q.{question.question_code}",
            table_headers=headers,
        )
        db.add(tbl)
        db.flush()

        for r_idx, row_cells in enumerate(tbl_in.rows, start=1):
            row = AnswerRow(table_id=tbl.id, row_order=r_idx, entry_group=1, row_type="standard")
            db.add(row)
            db.flush()
            for c_idx in range(len(headers)):
                val = (row_cells[c_idx] if c_idx < len(row_cells) else "").strip()
                if not val or val in ("-", "—"):
                    db.add(AnswerCell(row_id=row.id, col_index=c_idx, cell_mode="empty"))
                elif val.startswith("(") and val.endswith(")"):
                    db.add(AnswerCell(row_id=row.id, col_index=c_idx, cell_mode="static", static_text=val))
                else:
                    if val not in opt_map:
                        is_amt = bool(re.match(r"^[₹\d,.\s()-]+$", val))
                        opt = QuestionOption(
                            question_id=question_id,
                            option_text=val[:255],
                            option_type="amount" if is_amt else "particular",
                            is_distractor=False,
                            quantity=1,
                        )
                        db.add(opt)
                        db.flush()
                        opt_map[val] = opt
                    else:
                        opt_map[val].quantity += 1
                    db.add(
                        AnswerCell(
                            row_id=row.id,
                            col_index=c_idx,
                            cell_mode="dropzone",
                            correct_option_id=opt_map[val].id,
                        )
                    )

    db.commit()
    return {"ok": True, "options": len(opt_map)}
