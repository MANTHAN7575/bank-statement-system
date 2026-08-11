import io
from typing import List, Dict, Any
import pandas as pd


def _prepare_dataframe(transactions_data: List[Dict[str, Any]]) -> pd.DataFrame:
    """Helper function to transform transaction dicts into a structured DataFrame."""
    if not transactions_data:
        return pd.DataFrame(columns=["Date", "Description", "Category", "Debit", "Credit", "Balance"])

    records = []
    for tx in transactions_data:
        records.append({
            "Date": tx.get("date", ""),
            "Description": tx.get("description", ""),
            "Category": tx.get("category", "Uncategorized"),
            "Debit": float(tx.get("debit", 0.0)),
            "Credit": float(tx.get("credit", 0.0)),
            "Balance": float(tx.get("balance", 0.0)),
        })

    df = pd.DataFrame(records)
    # Ensure correct column ordering
    cols = ["Date", "Description", "Category", "Debit", "Credit", "Balance"]
    return df[cols]


def export_to_csv(transactions_data: List[Dict[str, Any]]) -> bytes:
    """Exports transactions data to a CSV byte buffer."""
    df = _prepare_dataframe(transactions_data)
    buffer = io.StringIO()
    df.to_csv(buffer, index=False)
    return buffer.getvalue().encode("utf-8")


def export_to_excel(transactions_data: List[Dict[str, Any]]) -> bytes:
    """Exports transactions data to an Excel (.xlsx) byte buffer using openpyxl."""
    df = _prepare_dataframe(transactions_data)
    buffer = io.BytesIO()
    
    with pd.ExcelWriter(buffer, engine="openpyxl") as writer:
        df.to_excel(writer, index=False, sheet_name="Transactions")
        
        # Apply formatting if sheet is accessible
        workbook = writer.book
        worksheet = writer.sheets["Transactions"]
        
        # Auto-fit column widths
        for col in worksheet.columns:
            max_len = max(len(str(cell.value or "")) for cell in col)
            col_letter = col[0].column_letter
            worksheet.column_dimensions[col_letter].width = max(max_len + 3, 12)

    buffer.seek(0)
    return buffer.getvalue()
