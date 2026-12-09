from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.routers.auth import require_admin
from app.schemas.question import QuestionCreate, QuestionDetail, QuestionSummary
from app.services import question_service

router = APIRouter(prefix="/questions", tags=["Questions"])


@router.get("", response_model=list[QuestionSummary])
def list_questions(db: Session = Depends(get_db)) -> list[QuestionSummary]:
    """List all available table-based questions."""
    return question_service.list_questions(db)


@router.get("/{question_id}", response_model=QuestionDetail)
def get_question(question_id: int, db: Session = Depends(get_db)) -> QuestionDetail:
    """Fetch a single question with its table structure and draggable options."""
    return question_service.get_question_or_404(db, question_id)


@router.post("", response_model=QuestionDetail, status_code=status.HTTP_201_CREATED)
def create_question(
    payload: QuestionCreate, db: Session = Depends(get_db), _: dict = Depends(require_admin)
) -> QuestionDetail:
    """Create a new table-based question with options, rows, and dropzone cells."""
    return question_service.create_question(db, payload)


@router.delete("/{question_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_question(question_id: int, db: Session = Depends(get_db)) -> None:
    """Delete a question by ID."""
    question_service.delete_question(db, question_id)
