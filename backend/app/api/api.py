from fastapi import APIRouter
from app.api.endpoints import auth, users, statements

api_router = APIRouter()

api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(statements.router)
