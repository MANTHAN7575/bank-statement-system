from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict


class TransactionBase(BaseModel):
    date: Optional[str] = None
    description: str
    debit: float = 0.0
    credit: float = 0.0
    balance: float = 0.0
    category: str = "Uncategorized"


class TransactionCreate(TransactionBase):
    pass


class TransactionResponse(TransactionBase):
    id: int
    statement_id: int

    model_config = ConfigDict(from_attributes=True)


class TransactionReclassifyRequest(BaseModel):
    category: str


class CategorySummary(BaseModel):
    category: str
    total_debit: float
    total_credit: float
    count: int


class StatementSummary(BaseModel):
    total_debit: float
    total_credit: float
    net_flow: float
    total_transactions: int
    categories: List[CategorySummary]


class StatementBase(BaseModel):
    filename: str
    bank_name: Optional[str] = None
    account_holder: Optional[str] = None
    account_number: Optional[str] = None


class StatementCreate(StatementBase):
    pass


class StatementResponse(StatementBase):
    id: int
    user_id: Optional[int] = None
    created_at: datetime
    transaction_count: int = 0

    model_config = ConfigDict(from_attributes=True)


class StatementDetailResponse(StatementResponse):
    pdf_type: Optional[str] = "text"
    transactions: List[TransactionResponse] = []
    summary: Optional[StatementSummary] = None

    model_config = ConfigDict(from_attributes=True)
