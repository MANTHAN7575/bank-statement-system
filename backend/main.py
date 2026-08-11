from typing import Any
from fastapi import FastAPI, Depends, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.database import engine, get_db
from app.models import Base
from app.models.user import User
from app.schemas.response import ResponseEnvelope
from app.schemas.statement import StatementDetailResponse
from app.api.api import api_router
from app.api.endpoints.statements import upload_statement as protected_upload_statement
from app.api.deps import get_current_user

# Initialize Database Schema Tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Backend service for bank statement parsing, hybrid classification, and user authentication.",
    version=settings.VERSION
)

# CORS Configuration dynamically loaded from settings.CORS_ORIGINS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Central API Router
app.include_router(api_router, prefix=settings.API_V1_STR)


# Top-level Health Check / Root Endpoint
@app.get("/", response_model=ResponseEnvelope[dict])
def read_root() -> Any:
    """Root health check endpoint wrapped in standardized envelope."""
    return ResponseEnvelope(
        success=True,
        message="Bank Statement Processing & Classification API is online.",
        data={
            "status": "online",
            "service": settings.PROJECT_NAME,
            "version": settings.VERSION
        }
    )


# Route alias for top-level /api/upload backward compatibility
@app.post("/api/upload", response_model=ResponseEnvelope[StatementDetailResponse], tags=["Statements"])
async def upload_statement_alias(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """Alias for POST /api/statements/upload with authorization dependency."""
    return await protected_upload_statement(file=file, db=db, current_user=current_user)
