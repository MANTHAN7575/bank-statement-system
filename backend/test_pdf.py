import sys
import json
import os
import io

# Configure stdout UTF-8 encoding for Windows PowerShell compatibility
if hasattr(sys.stdout, "reconfigure"):
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass


def dump_raw_diagnostics(pdf_bytes: bytes):
    """STEP 1: Deep diagnostic - dumps exact raw text from every extraction engine."""
    print("\n--- RAW TEXT DIAGNOSTIC DUMP ---")

    # 1. pdfplumber
    import pdfplumber

    plumber_text = ""
    plumber_tables = 0
    try:
        with pdfplumber.open(io.BytesIO(pdf_bytes)) as pdf:
            for i, page in enumerate(pdf.pages):
                txt = page.extract_text() or ""
                plumber_text += txt
                tbls = page.extract_tables() or []
                plumber_tables += len(tbls)
    except Exception as e:
        print(f"  pdfplumber error: {e}")

    print(f"  pdfplumber text length : {len(plumber_text.strip())}")
    print(f"  pdfplumber tables found: {plumber_tables}")
    if plumber_text.strip():
        print(f"  pdfplumber snippet     : {repr(plumber_text.strip()[:200])}")

    # 2. PyMuPDF
    fitz_text = ""
    fitz_images = 0
    try:
        import pymupdf

        doc = pymupdf.open(stream=pdf_bytes, filetype="pdf")
        for page in doc:
            fitz_text += page.get_text() or ""
            fitz_images += len(page.get_images())
    except ImportError:
        print("  PyMuPDF: not installed")
    except Exception as e:
        print(f"  PyMuPDF error: {e}")

    print(f"  PyMuPDF text length    : {len(fitz_text.strip())}")
    print(f"  PyMuPDF images found   : {fitz_images}")
    if fitz_text.strip():
        print(f"  PyMuPDF snippet        : {repr(fitz_text.strip()[:200])}")

    # 3. Determine type
    has_text = len(plumber_text.strip()) > 20 or len(fitz_text.strip()) > 20
    print(f"  PDF classification     : {'Direct Text PDF' if has_text else 'Image-Only PDF (needs OCR)'}")
    print("--- END DIAGNOSTIC DUMP ---\n")


def test_single_pdf(file_path):
    if not os.path.exists(file_path):
        print(f"Error: File not found at {file_path}")
        return

    print(f"\n==================================================")
    print(f"Testing PDF Extraction for: {os.path.basename(file_path)}")
    print(f"==================================================")

    with open(file_path, "rb") as f:
        pdf_bytes = f.read()

    # Run diagnostics first
    dump_raw_diagnostics(pdf_bytes)

    # Run the actual extraction pipeline
    from app.services.pdf_extractor_service import process_pdf_statement

    result = process_pdf_statement(pdf_bytes, filename=os.path.basename(file_path))

    print(f"Detected PDF Type : {result.get('pdf_type')}")
    print(f"Bank Name         : {result.get('bank_name')}")
    print(f"Account Holder    : {result.get('account_holder')}")
    print(f"Account Number    : {result.get('account_number')}")
    print(f"Total Debits      : {result.get('total_debit')}")
    print(f"Total Credits     : {result.get('total_credit')}")
    print(f"Net Balance       : {result.get('net_balance')}")
    print(f"Extracted Items   : {len(result.get('transactions', []))}")
    print(f"--------------------------------------------------")
    print("LINE ITEMS EXTRACTED:")
    print(json.dumps(result.get("transactions", []), indent=2))
    print(f"==================================================\n")


if __name__ == "__main__":
    if len(sys.argv) > 1:
        test_single_pdf(sys.argv[1])
    else:
        # Default fallback test
        test_single_pdf("sample_bank_statement.pdf")
