from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.db.database import Base


class Statement(Base):
    """SQLAlchemy model for bank statements."""

    __tablename__ = "statements"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=True, index=True)
    filename = Column(String, nullable=False)
    bank_name = Column(String, nullable=True)
    account_holder = Column(String, nullable=True)
    account_number = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    user = relationship("User", back_populates="statements")
    transactions = relationship(
        "Transaction",
        back_populates="statement",
        cascade="all, delete-orphan",
    )


class Transaction(Base):
    """SQLAlchemy model for individual bank statement transactions."""

    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    statement_id = Column(
        Integer, ForeignKey("statements.id", ondelete="CASCADE"), nullable=False, index=True
    )
    date = Column(String, nullable=True)
    description = Column(String, nullable=False)
    debit = Column(Float, default=0.0, nullable=False)
    credit = Column(Float, default=0.0, nullable=False)
    balance = Column(Float, default=0.0, nullable=False)
    category = Column(String, default="Uncategorized", nullable=False)

    # Relationship to parent statement
    statement = relationship("Statement", back_populates="transactions")
