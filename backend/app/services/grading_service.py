from collections import Counter, defaultdict
from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.question import (
    AnswerCell,
    AnswerRow,
    Question,
    QuestionOption,
    UserAttempt,
)
from app.schemas.question import (
    CellFeedback,
    McqFeedback,
    SubmitAttemptRequest,
    SubmitAttemptResponse,
)
from app.services.question_service import get_question_or_404


def _option_text(option_map: dict[int, QuestionOption], option_id: int | None) -> str | None:
    if option_id is None or option_id not in option_map:
        return None
    return option_map[option_id].option_text


def _grade_unordered_group(
    rows: list[AnswerRow],
    answers: dict[int, int],
    option_map: dict[int, QuestionOption],
) -> list[CellFeedback]:
    """Grade debit/credit rows within the same entry_group in an order-independent way."""
    row_drop_cells: list[tuple[AnswerRow, list[AnswerCell]]] = []
    expected_pool: list[tuple[int, tuple[tuple[int, int | None], ...]]] = []

    for row in rows:
        drops = sorted(
            [c for c in row.cells if c.cell_mode == "dropzone"],
            key=lambda c: c.col_index,
        )
        if not drops:
            continue
        sig = tuple((c.col_index, c.correct_option_id) for c in drops)
        row_drop_cells.append((row, drops))
        expected_pool.append((row.id, sig))

    unused_indices = set(range(len(expected_pool)))
    feedback_by_cell: dict[int, CellFeedback] = {}
    unmatched_rows: list[tuple[int, AnswerRow, list[AnswerCell]]] = []

    for idx, (row, drops) in enumerate(row_drop_cells):
        submitted_sig = tuple((c.col_index, answers.get(c.id)) for c in drops)
        matched_pool_idx: int | None = None

        for pool_idx in sorted(unused_indices):
            _, exp_sig = expected_pool[pool_idx]
            if submitted_sig == exp_sig:
                matched_pool_idx = pool_idx
                break

        if matched_pool_idx is not None:
            unused_indices.remove(matched_pool_idx)
            for c in drops:
                sub_opt = answers.get(c.id)
                feedback_by_cell[c.id] = CellFeedback(
                    cell_id=c.id,
                    submitted_option_id=sub_opt,
                    is_correct=True,
                    expected_option_text=_option_text(option_map, sub_opt),
                )
        else:
            unmatched_rows.append((idx, row, drops))

    remaining_pool = sorted(unused_indices)
    for row_idx, row, drops in unmatched_rows:
        if row_idx in remaining_pool:
            chosen_idx = row_idx
            remaining_pool.remove(row_idx)
        elif remaining_pool:
            chosen_idx = remaining_pool.pop(0)
        else:
            chosen_idx = row_idx

        _, exp_sig = expected_pool[chosen_idx]
        exp_by_col = dict(exp_sig)

        for c in drops:
            sub_opt = answers.get(c.id)
            exp_opt = exp_by_col.get(c.col_index)
            is_ok = sub_opt is not None and sub_opt == exp_opt
            feedback_by_cell[c.id] = CellFeedback(
                cell_id=c.id,
                submitted_option_id=sub_opt,
                is_correct=is_ok,
                expected_option_text=_option_text(option_map, exp_opt),
            )

    return [
        feedback_by_cell[c.id]
        for _, drops in row_drop_cells
        for c in drops
    ]


def _grade_mcq(
    question: Question,
    payload: SubmitAttemptRequest,
) -> tuple[int, int, bool, list[McqFeedback]]:
    mcq_feedback: list[McqFeedback] = []
    for item in question.mcq_items:
        submitted_choice_id = payload.answers.get(item.id)
        correct_choice = next((c for c in item.choices if c.is_correct), None)
        is_ok = (
            submitted_choice_id is not None
            and correct_choice is not None
            and submitted_choice_id == correct_choice.id
        )
        mcq_feedback.append(
            McqFeedback(
                mcq_item_id=item.id,
                submitted_choice_id=submitted_choice_id,
                correct_choice_id=correct_choice.id if correct_choice else None,
                correct_choice_label=correct_choice.choice_label if correct_choice else None,
                is_correct=is_ok,
                explanation=item.explanation,
            )
        )

    score = sum(1 for f in mcq_feedback if f.is_correct)
    max_score = len(mcq_feedback)
    is_correct = max_score > 0 and score == max_score
    return score, max_score, is_correct, mcq_feedback


def _grade_table_dnd(
    question: Question,
    payload: SubmitAttemptRequest,
) -> tuple[int, int, bool, list[CellFeedback]]:
    option_map: dict[int, QuestionOption] = {opt.id: opt for opt in question.options}

    used_counts: Counter[int] = Counter()
    for _, opt_id in payload.answers.items():
        if opt_id not in option_map:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid option_id {opt_id} for question {question.id}",
            )
        used_counts[opt_id] += 1
        if used_counts[opt_id] > option_map[opt_id].quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Option '{option_map[opt_id].option_text}' used more times than allowed",
            )

    feedback_map: dict[int, CellFeedback] = {}
    for tbl in question.tables:
        grouped_rows: dict[tuple[int, str], list[AnswerRow]] = defaultdict(list)
        direct_rows: list[AnswerRow] = []

        for row in tbl.rows:
            if row.row_type in ("debit", "credit"):
                grouped_rows[(row.entry_group, row.row_type)].append(row)
            else:
                direct_rows.append(row)

        for group_rows in grouped_rows.values():
            for fb in _grade_unordered_group(group_rows, payload.answers, option_map):
                feedback_map[fb.cell_id] = fb

        for row in direct_rows:
            for cell in row.cells:
                if cell.cell_mode != "dropzone":
                    continue
                sub_opt = payload.answers.get(cell.id)
                is_ok = sub_opt is not None and sub_opt == cell.correct_option_id
                feedback_map[cell.id] = CellFeedback(
                    cell_id=cell.id,
                    submitted_option_id=sub_opt,
                    is_correct=is_ok,
                    expected_option_text=_option_text(option_map, cell.correct_option_id),
                )

    ordered_feedback: list[CellFeedback] = [
        feedback_map[cell.id]
        for tbl in question.tables
        for row in tbl.rows
        for cell in row.cells
        if cell.id in feedback_map
    ]

    score = sum(1 for f in ordered_feedback if f.is_correct)
    max_score = len(ordered_feedback)
    is_correct = max_score > 0 and score == max_score
    return score, max_score, is_correct, ordered_feedback


def grade_and_save_attempt(
    db: Session,
    question_id: int,
    payload: SubmitAttemptRequest,
) -> SubmitAttemptResponse:
    """Validate submitted answers, grade them, persist UserAttempt, and return feedback."""
    question = get_question_or_404(db, question_id)

    cell_feedback: list[CellFeedback] = []
    mcq_feedback: list[McqFeedback] = []

    if question.question_type in ("mcq", "case_mcq"):
        score, max_score, is_correct, mcq_feedback = _grade_mcq(question, payload)
    else:
        score, max_score, is_correct, cell_feedback = _grade_table_dnd(question, payload)

    attempt = UserAttempt(
        question_id=question.id,
        user_name=payload.user_name or "Student",
        submitted_answers={str(k): v for k, v in payload.answers.items()},
        score=score,
        max_score=max_score,
        is_correct=is_correct,
    )
    db.add(attempt)
    db.commit()
    db.refresh(attempt)

    return SubmitAttemptResponse(
        attempt_id=attempt.id,
        question_id=question.id,
        question_type=question.question_type,
        score=score,
        max_score=max_score,
        is_correct=is_correct,
        feedback=cell_feedback,
        mcq_feedback=mcq_feedback,
    )


def list_question_attempts(db: Session, question_id: int) -> list[UserAttempt]:
    """Return recent attempts for a question."""
    get_question_or_404(db, question_id)
    stmt = (
        select(UserAttempt)
        .where(UserAttempt.question_id == question_id)
        .order_by(UserAttempt.submitted_at.desc())
        .limit(20)
    )
    return list(db.execute(stmt).scalars().all())
