from typing import Generic, Optional, TypeVar, Any
from pydantic import BaseModel

T = TypeVar("T")


class ResponseEnvelope(BaseModel, Generic[T]):
    """Standardized response envelope for all API endpoints."""
    success: bool = True
    message: str = "Operation completed successfully"
    data: Optional[T] = None
