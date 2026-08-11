from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Query, status
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.api.deps import get_current_user
from app.models.user import User
from app.models.statement import Statement, Transaction
from app.schemas.statement import (
    StatementResponse, StatementDetailResponse, StatementSummary, CategorySummary,
    TransactionResponse, TransactionReclassifyRequest
)
from app.schemas.response import ResponseEnvelope
from app.crud.crud_statement import (
    create_statement, save_classified_transactions, get_statements,
    get_statement_by_id, delete_statement, reclassify_transaction
)
from extractor import parse_pdf_statement
from classifier import TransactionClassifier
from exporter import export_to_csv, export_to_excel

router = APIRouter(prefix="/statements", tags=["Statements"])

classifier = TransactionClassifier()


def compute_statement_summary(transactions: List[Transaction]) -> StatementSummary:
    """Computes summary metrics and category breakdown for transactions list."""
    total_debit = sum(t.debit for t in transactions)
    total_credit = sum(t.credit for t in transactions)
    net_flow = total_credit - total_debit

    cat_map = {}
    for t in transactions:
        cat = t.category or "Others"
        if cat not in cat_map:
            cat_map[cat] = {"total_debit": 0.0, "total_credit": 0.0, "count": 0}
        cat_map[cat]["total_debit"] += t.debit
        cat_map[cat]["total_credit"] += t.credit
        cat_map[cat]["count"] += 1

    categories = [
        CategorySummary(
            category=k,
            total_debit=round(v["total_debit"], 2),
            total_credit=round(v["total_credit"], 2),
            count=v["count"]
        ) for k, v in cat_map.items()
    ]

    return StatementSummary(
        total_debit=round(total_debit, 2),
        total_credit=round(total_credit, 2),
        net_flow=round(net_flow, 2),
        total_transactions=len(transactions),
        categories=categories
    )


@router.post("/upload", response_model=ResponseEnvelope[StatementDetailResponse], status_code=status.HTTP_201_CREATED)
async def upload_statement(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """
    Uploads bank statement PDF, auto-detects text vs scanned type, extracts metadata & transactions,
    classifies transactions using hybrid Non-LLM classifier, and persists to database.
    """
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")

    file_bytes = await file.read()
    if not file_bytes:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    # 1. Parse PDF
    parsed_data = parse_pdf_statement(file_bytes)
    meta = parsed_data.get("metadata", {})
    extracted_txs = parsed_data.get("transactions", [])
    pdf_type = parsed_data.get("pdf_type", "text")

    # 2. Create Statement record
    db_statement = create_statement(db, filename=file.filename, meta=meta, user_id=current_user.id)

    # 3. Classify and save transactions
    db_txs = save_classified_transactions(db, statement_id=db_statement.id, extracted_txs=extracted_txs, classifier=classifier)

    # 4. Prepare response envelope
    summary = compute_statement_summary(db_txs)
    detail_resp = StatementDetailResponse(
        id=db_statement.id,
        user_id=db_statement.user_id,
        filename=db_statement.filename,
        bank_name=db_statement.bank_name,
        account_holder=db_statement.account_holder,
        account_number=db_statement.account_number,
        created_at=db_statement.created_at,
        transaction_count=len(db_txs),
        pdf_type=pdf_type,
        transactions=[TransactionResponse.model_validate(t) for t in db_txs],
        summary=summary
    )

    return ResponseEnvelope(
        success=True,
        message="Bank statement parsed and classified successfully.",
        data=detail_resp
    )


@router.get("", response_model=ResponseEnvelope[List[StatementResponse]])
def list_statements(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """
    Retrieves list of all processed bank statements for the authenticated user.
    """
    statements = get_statements(db, user_id=current_user.id, skip=skip, limit=limit)
    results = []
    for stmt in statements:
        count = db.query(Transaction).filter(Transaction.statement_id == stmt.id).count()
        stmt_resp = StatementResponse(
            id=stmt.id,
            user_id=stmt.user_id,
            filename=stmt.filename,
            bank_name=stmt.bank_name,
            account_holder=stmt.account_holder,
            account_number=stmt.account_number,
            created_at=stmt.created_at,
            transaction_count=count
        )
        results.append(stmt_resp)

    return ResponseEnvelope(
        success=True,
        message="Statements retrieved successfully.",
        data=results
    )


@router.get("/{statement_id}", response_model=ResponseEnvelope[StatementDetailResponse])
def get_statement(
    statement_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """
    Retrieves detailed statement data including transactions list and financial summary.
    """
    statement = get_statement_by_id(db, statement_id=statement_id, user_id=current_user.id)
    if not statement:
        raise HTTPException(status_code=404, detail="Statement not found.")

    transactions = db.query(Transaction).filter(Transaction.statement_id == statement_id).all()
    summary = compute_statement_summary(transactions)

    detail_resp = StatementDetailResponse(
        id=statement.id,
        user_id=statement.user_id,
        filename=statement.filename,
        bank_name=statement.bank_name,
        account_holder=statement.account_holder,
        account_number=statement.account_number,
        created_at=statement.created_at,
        transaction_count=len(transactions),
        pdf_type="text",
        transactions=[TransactionResponse.model_validate(t) for t in transactions],
        summary=summary
    )

    return ResponseEnvelope(
        success=True,
        message="Statement detail retrieved successfully.",
        data=detail_resp
    )


@router.delete("/{statement_id}", response_model=ResponseEnvelope[None])
def delete_statement_endpoint(
    statement_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """
    Permanently deletes a bank statement and all associated transaction records.
    """
    success = delete_statement(db, statement_id=statement_id, user_id=current_user.id)
    if not success:
        raise HTTPException(status_code=404, detail="Statement not found or access denied.")

    return ResponseEnvelope(
        success=True,
        message="Statement deleted successfully.",
        data=None
    )


@router.patch("/transactions/{transaction_id}/reclassify", response_model=ResponseEnvelope[TransactionResponse])
def reclassify_transaction_endpoint(
    transaction_id: int,
    req: TransactionReclassifyRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """
    Manually reclassifies a transaction's category tag.
    """
    updated_tx = reclassify_transaction(db, transaction_id=transaction_id, new_category=req.category, user_id=current_user.id)
    if not updated_tx:
        raise HTTPException(status_code=404, detail="Transaction not found or access denied.")

    return ResponseEnvelope(
        success=True,
        message="Transaction reclassified successfully.",
        data=TransactionResponse.model_validate(updated_tx)
    )


@router.get("/{statement_id}/export")
def export_statement_file(
    statement_id: int,
    format: str = Query("csv", pattern="^(csv|excel)$"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """
    Streams CSV or Excel file containing transaction details for a statement.
    """
    statement = get_statement_by_id(db, statement_id=statement_id, user_id=current_user.id)
    if not statement:
        raise HTTPException(status_code=404, detail="Statement not found.")

    transactions = db.query(Transaction).filter(Transaction.statement_id == statement_id).all()
    tx_dicts = [
        {
            "date": t.date,
            "description": t.description,
            "category": t.category,
            "debit": t.debit,
            "credit": t.credit,
            "balance": t.balance
        }
        for t in transactions
    ]

    clean_filename = statement.filename.rsplit(".", 1)[0]

    if format.lower() == "csv":
        csv_bytes = export_to_csv(tx_dicts)
        return Response(
            content=csv_bytes,
            media_type="text/csv",
            headers={
                "Content-Disposition": f"attachment; filename={clean_filename}_transactions.csv"
            }
        )
    else:  # excel
        excel_bytes = export_to_excel(tx_dicts)
        return Response(
            content=excel_bytes,
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={
                "Content-Disposition": f"attachment; filename={clean_filename}_transactions.xlsx"
            }
        )
