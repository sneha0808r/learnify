from datetime import datetime, timedelta, timezone
from typing import Optional
import jwt
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from passlib.context import CryptContext
from pydantic import BaseModel, Field
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db

router = APIRouter(prefix="/auth", tags=["Auth"])

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer(auto_error=False)

SECRET_KEY = getattr(settings, "jwt_secret", None) or "learnif-secret-key-change-in-prod"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_HOURS = 24


class RegisterRequest(BaseModel):
    username: str = Field(..., min_length=3, max_length=40)
    password: str = Field(..., min_length=6, max_length=128)
    class_division: str = Field(..., pattern="^(10th|11th|12th)$")
    stream: Optional[str] = Field(None, pattern="^(PCM|PCB|Commerce)$")
    email: Optional[str] = None
    phone: Optional[str] = None
    city: Optional[str] = None


class LoginRequest(BaseModel):
    username: str
    password: str


def create_access_token(user: dict) -> str:
    payload = {
        "sub": str(user["id"]),
        "username": user["username"],
        "role": user["role"],
        "exp": datetime.now(timezone.utc) + timedelta(hours=ACCESS_TOKEN_EXPIRE_HOURS),
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
    db: Session = Depends(get_db),
) -> dict:
    if not credentials:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = int(payload["sub"])
    except Exception:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired token")

    row = db.execute(
        text("SELECT id, username, role, class_division, stream, email, phone, city FROM users WHERE id = :id"),
        {"id": user_id},
    ).mappings().first()
    if not row:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
    return dict(row)


def require_admin(user: dict = Depends(get_current_user)) -> dict:
    if user.get("role") != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required")
    return user


@router.post("/register")
def register(req: RegisterRequest, db: Session = Depends(get_db)):
    if req.class_division in ("11th", "12th") and not req.stream:
        raise HTTPException(status_code=400, detail="Stream (PCM, PCB, or Commerce) is required for 11th and 12th.")
    stream_val = req.stream if req.class_division in ("11th", "12th") else None

    existing = db.execute(
        text("SELECT id FROM users WHERE username = :u"),
        {"u": req.username},
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Username already exists")

    pw_hash = pwd_context.hash(req.password)
    res = db.execute(
        text(
            """
            INSERT INTO users (username, password_hash, role, class_division, stream, email, phone, city)
            VALUES (:u, :p, 'student', :cd, :st, :em, :ph, :ct)
            """
        ),
        {
            "u": req.username,
            "p": pw_hash,
            "cd": req.class_division,
            "st": stream_val,
            "em": req.email,
            "ph": req.phone,
            "ct": req.city,
        },
    )
    db.commit()
    user = {
        "id": res.lastrowid,
        "username": req.username,
        "role": "student",
        "class_division": req.class_division,
        "stream": stream_val,
        "email": req.email,
        "phone": req.phone,
        "city": req.city,
    }
    return {"access_token": create_access_token(user), "token_type": "bearer", "user": user}


@router.post("/login")
def login(req: LoginRequest, db: Session = Depends(get_db)):
    has_admin = db.execute(text("SELECT id FROM users WHERE role = 'admin' LIMIT 1")).first()
    if not has_admin:
        admin_hash = pwd_context.hash("admin123")
        db.execute(
            text(
                "INSERT INTO users (username, password_hash, role, class_division, stream) "
                "VALUES ('admin', :p, 'admin', '12th', 'Commerce')"
            ),
            {"p": admin_hash},
        )
        db.commit()

    row = db.execute(
        text("SELECT id, username, password_hash, role, class_division, stream, email, phone, city FROM users WHERE username = :u"),
        {"u": req.username},
    ).mappings().first()
    if not row or not pwd_context.verify(req.password, row["password_hash"]):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid username or password")

    user = dict(row)
    user.pop("password_hash", None)
    return {"access_token": create_access_token(user), "token_type": "bearer", "user": user}


@router.get("/me")
def me(user: dict = Depends(get_current_user)):
    return user
