from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session
from app.models.statement import Statement, Transaction


def create_statement(
    db: Session, filename: str, meta: Dict[str, Any], user_id: Optional[int] = None
) -> Statement:
    """Creates a new Statement record linked to a user."""
    statement = Statement(
        user_id=user_id,
        filename=filename,
        bank_name=meta.get("bank_name"),
        account_holder=meta.get("account_holder"),
        account_number=meta.get("account_number"),
    )
    db.add(statement)
    db.commit()
    db.refresh(statement)
    return statement


def save_classified_transactions(
    db: Session, statement_id: int, extracted_txs: List[Dict[str, Any]], classifier: Any
) -> List[Transaction]:
    """Classifies extracted transactions and saves them to database."""
    db_txs = []
    for tx in extracted_txs:
        desc = tx.get("description", "")
        debit = float(tx.get("debit", 0.0))
        credit = float(tx.get("credit", 0.0))
        
        category = classifier.classify(description=desc, debit=debit, credit=credit)

        db_tx = Transaction(
            statement_id=statement_id,
            date=tx.get("date"),
            description=desc,
            debit=debit,
            credit=credit,
            balance=float(tx.get("balance", 0.0)),
            category=category,
        )
        db.add(db_tx)
        db_txs.append(db_tx)

    db.commit()
    for tx in db_txs:
        db.refresh(tx)
    return db_txs


def get_statements(db: Session, user_id: Optional[int] = None, skip: int = 0, limit: int = 100) -> List[Statement]:
    """Retrieves list of statements for a user (or all if user_id is None)."""
    query = db.query(Statement)
    if user_id is not None:
        query = query.filter(Statement.user_id == user_id)
    return query.order_by(Statement.created_at.desc()).offset(skip).limit(limit).all()


def get_statement_by_id(db: Session, statement_id: int, user_id: Optional[int] = None) -> Optional[Statement]:
    """Fetches single statement by ID with user ownership check."""
    query = db.query(Statement).filter(Statement.id == statement_id)
    if user_id is not None:
        query = query.filter(Statement.user_id == user_id)
    return query.first()


def delete_statement(db: Session, statement_id: int, user_id: Optional[int] = None) -> bool:
    """Permanently deletes a statement and all associated extracted transaction rows."""
    statement = get_statement_by_id(db, statement_id=statement_id, user_id=user_id)
    if not statement:
        return False

    # Delete associated transactions first
    db.query(Transaction).filter(Transaction.statement_id == statement_id).delete(synchronize_session=False)
    # Delete statement record
    db.delete(statement)
    db.commit()
    return True


def reclassify_transaction(
    db: Session, transaction_id: int, new_category: str, user_id: Optional[int] = None
) -> Optional[Transaction]:
    """Updates a transaction's category tag."""
    query = db.query(Transaction).join(Statement).filter(Transaction.id == transaction_id)
    if user_id is not None:
        query = query.filter(Statement.user_id == user_id)
    
    tx = query.first()
    if not tx:
        return None
        
    tx.category = new_category.strip()
    db.commit()
    db.refresh(tx)
    return tx
