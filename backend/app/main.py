from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.routers import attempts, auth, questions

app = FastAPI(
    title="Learnif API",
    description="Backend API for Learnif accounting table drag-and-drop Q&A platform",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api")
app.include_router(questions.router, prefix="/api")
app.include_router(attempts.router, prefix="/api")


@app.get("/api/health", tags=["Health"])
def health_check() -> dict[str, str]:
    """Simple liveness endpoint."""
    return {"status": "ok", "app": "learnif"}
