from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status, Request
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.schemas.user import UserCreate, UserResponse, Token, LoginRequest
from app.schemas.response import ResponseEnvelope
from app.crud.crud_user import get_user_by_email, create_user, authenticate_user
from app.core.security import create_access_token

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=ResponseEnvelope[Token], status_code=status.HTTP_201_CREATED)
def register(
    user_in: UserCreate,
    db: Session = Depends(get_db)
) -> Any:
    """
    Registers a new user account and returns a JWT access token.
    """
    existing_user = get_user_by_email(db, email=user_in.email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this email already exists."
        )

    user = create_user(db, user_in)
    access_token = create_access_token(subject=user.email)

    return ResponseEnvelope(
        success=True,
        message="User registered successfully.",
        data=Token(access_token=access_token, token_type="bearer")
    )


@router.post("/login", response_model=ResponseEnvelope[Token])
async def login(
    request: Request,
    db: Session = Depends(get_db)
) -> Any:
    """
    Authenticates user credentials (accepts OAuth2 Form Data or JSON body)
    and returns a JWT access token.
    """
    email = None
    password = None

    # Check content-type to support both Form Data and JSON requests
    content_type = request.headers.get("content-type", "")
    if "application/x-www-form-urlencoded" in content_type or "multipart/form-data" in content_type:
        form = await request.form()
        email = form.get("username") or form.get("email")
        password = form.get("password")
    else:
        try:
            body = await request.json()
            email = body.get("email") or body.get("username")
            password = body.get("password")
        except Exception:
            pass

    if not email or not password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email/username and password are required."
        )

    user = authenticate_user(db, email=str(email), password=str(password))
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Inactive user account."
        )

    access_token = create_access_token(subject=user.email)

    return ResponseEnvelope(
        success=True,
        message="Login successful.",
        data=Token(access_token=access_token, token_type="bearer")
    )
