from typing import Any
from fastapi import APIRouter, Depends
from app.api.deps import get_current_user
from app.models.user import User
from app.schemas.user import UserResponse
from app.schemas.response import ResponseEnvelope

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/me", response_model=ResponseEnvelope[UserResponse])
def get_user_me(
    current_user: User = Depends(get_current_user)
) -> Any:
    """
    Protected endpoint to retrieve current authenticated user profile.
    """
    user_resp = UserResponse.model_validate(current_user)
    return ResponseEnvelope(
        success=True,
        message="User profile retrieved successfully.",
        data=user_resp
    )
