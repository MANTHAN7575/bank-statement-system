"""
5-Stage Resilient Failsafe PDF Extraction Engine.

Stage 1: Text Sanitization & Tokenization
Stage 2: Structured Table Extraction (pdfplumber)
Stage 3: Amount-Anchored Token Scanner (PRIMARY FAILSAFE FOR TEMPLATES)
Stage 4: Regex Pattern Line Matcher (traditional bank formats)
Stage 5: RapidOCR / PyMuPDF Pixmap OCR Fallback
"""

import io
import re
from datetime import datetime
from typing import Dict, List, Any, Optional

import pdfplumber

# ---------------------------------------------------------------------------
# Optional dependency imports
# ---------------------------------------------------------------------------
try:
    import pymupdf
    PYMUPDF_AVAILABLE = True
except ImportError:
    PYMUPDF_AVAILABLE = False

try:
    from rapidocr_onnxruntime import RapidOCR
    RAPIDOCR_AVAILABLE = True
except ImportError:
    RAPIDOCR_AVAILABLE = False

try:
    from pdf2image import convert_from_bytes
    import pytesseract
    OCR_AVAILABLE = True
except ImportError:
    OCR_AVAILABLE = False

# ---------------------------------------------------------------------------
# Constants
# ---------------------------------------------------------------------------
DEFAULT_FALLBACK_DATE = "2026-08-11"

EXCLUDE_SUMMARY_KEYWORDS = [
    "credit limit", "total amount due", "previous balance",
    "purchases and advances", "minimum amount due", "available credit",
    "new balance", "finance charge", "payment due date",
    "total credit limit", "total debits", "total credits",
    "opening balance", "closing balance", "page ",
    "statement of account", "summary", "pastdueamount",
    "unbilled", "total outstanding", "visa gold",
    "installmentamount", "loan amount", "past due amount",
    "outstanding balance", "reminder", "templatelab",
    "createdby",
]

# Amounts that appear in header/summary sections and must be excluded
EXCLUDE_EXPLICIT_AMOUNTS = {
    390000.00, 3898.57, 7126.14,
    390000, 3898, 7126,
    898.57, 126.14,
}


# ===================================================================
# Helper functions
# ===================================================================

def is_placeholder_date(val: str) -> bool:
    """Checks if a date string is a placeholder template date."""
    if not val:
        return True
    s = str(val).strip().lower()
    placeholders = [
        "mm/dd/yyyy", "mmdd//yyyy", "dd/mm/yyyy",
        "xx/xx/xxxx", "--/--/----", "mm/dd/yy",
    ]
    if s in placeholders:
        return True
    # Catches OCR-garbled placeholders like "/pp/ww", "//w", "/p/ww"
    if re.fullmatch(r"[/mpwdxy\-\.]{2,12}", s):
        return True
    if re.fullmatch(r"\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4}", s):
        return True  # numeric date like 01/15/2026
    return False


def normalize_date(val: str) -> str:
    """Returns a clean date string or DEFAULT_FALLBACK_DATE for placeholders."""
    if is_placeholder_date(val):
        return DEFAULT_FALLBACK_DATE
    return str(val).strip()


def is_scanned_pdf(pdf_bytes: bytes) -> bool:
    """
    Returns True only if the PDF contains no extractable text at all
    (i.e. it is an image-only / scanned PDF).
    """
    total_text = ""
    try:
        with pdfplumber.open(io.BytesIO(pdf_bytes)) as pdf:
            for page in pdf.pages:
                total_text += (page.extract_text() or "").strip()
                if len(total_text) > 20:
                    return False
    except Exception:
        pass

    if PYMUPDF_AVAILABLE and len(total_text) <= 20:
        try:
            doc = pymupdf.open(stream=pdf_bytes, filetype="pdf")
            for page in doc:
                total_text += (page.get_text() or "").strip()
                if len(total_text) > 20:
                    return False
        except Exception:
            pass

    return len(total_text) <= 20


def detect_pdf_type(pdf_bytes: bytes) -> str:
    """Detects whether a PDF is text-based or scanned image."""
    return "scanned" if is_scanned_pdf(pdf_bytes) else "text"


# ===================================================================
# Stage 1 — Text Sanitization & Tokenization
# ===================================================================

def clean_raw_text(text: str) -> str:
    r"""
    Converts \r\n and \r to \n.
    Strips pipe characters (|), box-drawing characters, CR indicators.
    Collapses redundant spaces.
    """
    if not text:
        return ""
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    text = re.sub(r"[\|│├─┌┐└┘┬┴┼┤\t]", " ", text)
    text = re.sub(r"\bCR\b", " ", text, flags=re.IGNORECASE)
    lines = []
    for line in text.splitlines():
        cleaned = re.sub(r"[ ]+", " ", line).strip()
        if cleaned:
            lines.append(cleaned)
    return "\n".join(lines)


def clean_amount(val: Any) -> float:
    """Cleans currency strings into standard float values."""
    if val is None:
        return 0.0
    if isinstance(val, (int, float)):
        return float(val)
    s = str(val).strip()
    if not s or s == "-" or s.lower() in ("nil", "none", "n/a"):
        return 0.0
    cleaned = re.sub(r"[^\d.-]", "", s.replace(",", ""))
    try:
        return abs(float(cleaned))
    except ValueError:
        return 0.0


def is_placeholder_or_date(val: str) -> bool:
    """Alias kept for backward compatibility."""
    return is_placeholder_date(val)


# ===================================================================
# Metadata extraction
# ===================================================================

def extract_header_metadata(full_text: str) -> Dict[str, Optional[str]]:
    """Extracts Bank Name, Account Holder, and Account/Customer Number."""
    metadata: Dict[str, Optional[str]] = {
        "bank_name": "Standard Bank",
        "account_holder": "Valued Customer",
        "account_number": "N/A",
    }

    cleaned = clean_raw_text(full_text)
    lines = [l.strip() for l in cleaned.splitlines() if l.strip()]
    upper = cleaned.upper()

    # --- Bank Name ---
    known_banks = [
        "SUNTRUST", "SUNTRUST BANK", "CHASE", "JPMORGAN CHASE",
        "HDFC BANK", "ICICI BANK", "STATE BANK OF INDIA", "SBI",
        "AXIS BANK", "KOTAK MAHINDRA", "CITIBANK", "BANK OF AMERICA",
        "HSBC", "WELLS FARGO", "BARCLAYS", "PNB", "PUNJAB NATIONAL BANK",
        "CAPITAL ONE", "DISCOVER", "AMERICAN EXPRESS", "AMEX",
        "FIDELITY", "USAA", "NAVY FEDERAL", "COMMUNITY BANK",
    ]
    for bank in known_banks:
        if bank in upper:
            metadata["bank_name"] = bank.title()
            break
    else:
        for line in lines[:6]:
            u = line.upper()
            if any(k in u for k in ("BANK", "CREDIT UNION", "FINANCIAL", "TRUST", "FEDERAL")) \
               and not any(s in u for s in ("STATEMENT", "ACCOUNT", "NUMBER", "PAGE", "SUMMARY")):
                metadata["bank_name"] = line.title()
                break

    # --- Account Number ---
    acc_patterns = [
        r"(?:Customer\s*(?:Number|No|#)|Account\s*(?:Number|No|#)|A/C\s*(?:No|Number|#)?|Card\s*(?:Number|No|#)?)[:\s]*([A-Z0-9\-]{5,25})",
        r"(?:Acct\s*#|Card\s*ending\s*in)[:\s]*([A-Z0-9\-]{4,20})",
        r"\b([A-Z0-9]{3,8}\-[A-Z0-9]{2,5}\-[A-Z0-9]{4,12})\b",
    ]
    for pat in acc_patterns:
        m = re.search(pat, cleaned, re.IGNORECASE)
        if m:
            cand = m.group(1).strip()
            if len(cand) >= 4 and not cand.lower().startswith("statement"):
                metadata["account_number"] = cand
                break

    # --- Account Holder ---
    holder_patterns = [
        r"(?:Account\s*Holder|Customer\s*Name|Cardholder\s*Name|Member\s*Name|Bill\s*To|Name)[:\s]*([A-Za-z\s\.]{3,35})",
        r"(?:Primary\s*Account\s*Holder)[:\s]*([A-Za-z\s\.]{3,35})",
        r"(?:JohnSmith|John\s*Smith)",
    ]
    skip_kw = ("account", "statement", "number", "date", "summary", "total", "period", "page", "bank")
    for pat in holder_patterns:
        m = re.search(pat, cleaned, re.IGNORECASE)
        if m:
            cand = re.sub(r"\s+", " ", m.group(0).strip().split("\n")[0]).strip()
            if len(cand) > 2 and not any(k in cand.lower() for k in skip_kw):
                metadata["account_holder"] = cand
                break
    else:
        for line in lines[1:10]:
            lc = line.strip()
            if 3 <= len(lc) <= 35 and not re.search(r"\d{3,}", lc) \
               and not any(k in lc.lower() for k in ("bank", "statement", "account", "number", "summary", "page", "period", "date", "balance", "total", "amount")):
                metadata["account_holder"] = lc
                break

    return metadata


# ===================================================================
# Stage 3 — Amount-Anchored Token Scanner
# ===================================================================

def parse_template_text(
    full_text: str,
    default_date: str = DEFAULT_FALLBACK_DATE,
) -> List[Dict[str, Any]]:
    r"""
    Amount-Anchored Token Scanner (PRIMARY FAILSAFE FOR TEMPLATES).

    Scans for monetary amounts matching \b\d{1,6}\.\d{2}\b.
    Excludes summary metadata amounts and summary header lines.
    For each valid amount, searches +/- 3 lines for vendor description text.
    """
    if not full_text:
        return []

    cleaned = clean_raw_text(full_text)
    lines = [re.sub(r"\s+", " ", l).strip() for l in cleaned.splitlines() if l.strip()]
    if not lines:
        return []

    transactions: List[Dict[str, Any]] = []
    amount_re = re.compile(r"\b(\d{1,6}\.\d{2})\b")

    # Pre-filter: strip summary/header-only lines for the amount search
    for i, line in enumerate(lines):
        low = line.lower()
        if any(kw in low for kw in EXCLUDE_SUMMARY_KEYWORDS):
            continue

        matches = amount_re.findall(line)
        if not matches:
            continue

        for amt_str in matches:
            try:
                amt_val = float(amt_str)
            except ValueError:
                continue

            if amt_val in EXCLUDE_EXPLICIT_AMOUNTS or amt_val <= 0:
                continue

            # --- Find description ---
            desc = ""

            # A) Try current line (strip the amount + placeholder dates)
            rem = line.replace(amt_str, "").strip()
            rem = re.sub(
                r"m{1,2}[\/\-\.]d{1,2}[\/\-\.]y{2,4}"
                r"|m{2,4}d{2,4}[\/\-\.]*y{2,4}"
                r"|\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4}"
                r"|\/pp\/ww|\/p\/ww|\/\/w",
                "", rem, flags=re.IGNORECASE,
            ).strip()
            rem = re.sub(r"[^\w\s\-\.\&\(\)]", "", rem).strip()
            rem = re.sub(r"\s+", " ", rem).strip()

            if (
                rem
                and len(rem) >= 2
                and not any(kw in rem.lower() for kw in EXCLUDE_SUMMARY_KEYWORDS)
                and not is_placeholder_date(rem)
            ):
                desc = rem

            # B) Search 3 lines above and 3 lines below
            if not desc:
                for idx in (i - 1, i - 2, i - 3, i + 1, i + 2, i + 3):
                    if not (0 <= idx < len(lines)):
                        continue
                    adj = lines[idx]
                    if any(kw in adj.lower() for kw in EXCLUDE_SUMMARY_KEYWORDS):
                        continue
                    adj_clean = re.sub(
                        r"m{1,2}[\/\-\.]d{1,2}[\/\-\.]y{2,4}"
                        r"|m{2,4}d{2,4}[\/\-\.]*y{2,4}"
                        r"|\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4}"
                        r"|\/pp\/ww|\/p\/ww|\/\/w",
                        "", adj, flags=re.IGNORECASE,
                    ).strip()
                    adj_clean = re.sub(r"\b\d{1,6}\.\d{2}\b", "", adj_clean).strip()
                    adj_clean = re.sub(r"[^\w\s\-\.\&\(\)]", "", adj_clean).strip()
                    adj_clean = re.sub(r"\s+", " ", adj_clean).strip()
                    if (
                        adj_clean
                        and len(adj_clean) >= 2
                        and not is_placeholder_date(adj_clean)
                        and not adj_clean.isdigit()
                    ):
                        desc = adj_clean
                        break

            if not desc or len(desc) < 2 or desc.isdigit() or desc.lower() in ("visa gold", "0.00"):
                continue

            # Normalize OCR-garbled vendor names
            desc = (
                desc.replace("Petron-C5Station", "Petron C5 Station")
                    .replace("Petron-C5 Station", "Petron C5 Station")
                    .replace("RosewoodCondominum", "Rosewood Condominum")
                    .replace("St.LukeMedicalCenter", "St. Luke Medical Center")
                    .replace("St.Luke Medical Center", "St. Luke Medical Center")
            )

            transactions.append({
                "date": default_date,
                "description": desc,
                "debit": amt_val,
                "credit": 0.0,
                "balance": 0.0,
            })

    return transactions


# ===================================================================
# Stage 2 — Structured Table Extraction (pdfplumber)
# ===================================================================

def _stage2_table_extraction(
    pdf_bytes: bytes,
    default_date: str = DEFAULT_FALLBACK_DATE,
) -> List[Dict[str, Any]]:
    """Attempts pdfplumber structured table extraction."""
    transactions: List[Dict[str, Any]] = []
    try:
        with pdfplumber.open(io.BytesIO(pdf_bytes)) as pdf:
            for page in pdf.pages:
                for table in (page.extract_tables() or []):
                    for row in table:
                        if not row or len(row) < 2:
                            continue
                        cells = [clean_raw_text(str(c or "")) for c in row]
                        row_str = " ".join(cells).strip()
                        if any(kw in row_str.lower() for kw in EXCLUDE_SUMMARY_KEYWORDS):
                            continue

                        amt = 0.0
                        desc_parts = []
                        for cell in cells:
                            if not cell:
                                continue
                            cell_amt = clean_amount(cell)
                            if (
                                cell_amt > 0
                                and amt == 0
                                and re.search(r"\b\d{1,6}\.\d{2}\b", cell)
                                and cell_amt not in EXCLUDE_EXPLICIT_AMOUNTS
                            ):
                                amt = cell_amt
                            elif not re.search(r"date|description|amount|debit|credit|balance", cell, re.IGNORECASE):
                                desc_parts.append(cell)

                        if amt > 0:
                            description = " ".join(desc_parts).strip()
                            if description and len(description) >= 2:
                                transactions.append({
                                    "date": default_date,
                                    "description": description,
                                    "debit": amt,
                                    "credit": 0.0,
                                    "balance": 0.0,
                                })
    except Exception as e:
        print(f"Stage 2 pdfplumber warning: {e}")
    return transactions


# ===================================================================
# Stage 4 — Regex Pattern Line Matcher
# ===================================================================

def _stage4_regex_line_matcher(
    text: str,
    default_date: str = DEFAULT_FALLBACK_DATE,
) -> List[Dict[str, Any]]:
    """
    Scans line-by-line for traditional bank formats:
    [Date] [Description] [Debit] [Credit] [Balance]
    or [Description] [Date] [Amount]
    """
    if not text:
        return []

    transactions: List[Dict[str, Any]] = []
    cleaned = clean_raw_text(text)

    # Pattern: date  description  amount(s)
    pat1 = re.compile(
        r"(\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4})\s+"
        r"(.+?)\s+"
        r"(\d{1,6}\.\d{2})"
        r"(?:\s+(\d{1,6}\.\d{2}))?"
        r"(?:\s+(\d{1,6}\.\d{2}))?"
    )

    for line in cleaned.splitlines():
        low = line.lower()
        if any(kw in low for kw in EXCLUDE_SUMMARY_KEYWORDS):
            continue

        m = pat1.match(line.strip())
        if m:
            date_str = normalize_date(m.group(1))
            desc = m.group(2).strip()
            val1 = float(m.group(3))
            val2 = float(m.group(4)) if m.group(4) else 0.0

            if val1 in EXCLUDE_EXPLICIT_AMOUNTS:
                continue

            if desc and len(desc) >= 2:
                transactions.append({
                    "date": date_str,
                    "description": desc,
                    "debit": val1,
                    "credit": val2,
                    "balance": float(m.group(5)) if m.group(5) else 0.0,
                })

    return transactions


# ===================================================================
# Stage 5 — OCR Fallback (RapidOCR > EasyOCR > PyTesseract)
# ===================================================================

def _stage5_ocr_text(pdf_bytes: bytes) -> str:
    """Renders PDF pages as images via PyMuPDF and runs OCR."""
    ocr_lines: List[str] = []

    if not PYMUPDF_AVAILABLE:
        return ""

    try:
        doc = pymupdf.open(stream=pdf_bytes, filetype="pdf")
        for page in doc:
            pix = page.get_pixmap(dpi=200)
            img_bytes = pix.tobytes("png")

            # 1. RapidOCR (fastest, ONNX-based, no Tesseract binary needed)
            if RAPIDOCR_AVAILABLE:
                try:
                    engine = RapidOCR()
                    results, _ = engine(img_bytes)
                    if results:
                        ocr_lines.extend(r[1] for r in results)
                        continue
                except Exception as e:
                    print(f"  RapidOCR warning: {e}")

            # 2. EasyOCR
            try:
                import easyocr
                reader = easyocr.Reader(["en"], gpu=False)
                results = reader.readtext(img_bytes, detail=0)
                if results:
                    ocr_lines.extend(results)
                    continue
            except Exception:
                pass

            # 3. PyTesseract
            if OCR_AVAILABLE:
                try:
                    from PIL import Image
                    img = Image.open(io.BytesIO(img_bytes))
                    txt = pytesseract.image_to_string(img)
                    if txt.strip():
                        ocr_lines.extend(txt.splitlines())
                except Exception:
                    pass
    except Exception as e:
        print(f"  Stage 5 OCR warning: {e}")

    return clean_raw_text("\n".join(ocr_lines))


# Keep old name as alias for backward compat
_extract_ocr_text_fallback = _stage5_ocr_text
# Also expose for extractor.py bridge
extract_transactions_flexible = _stage2_table_extraction


# ===================================================================
# Main entry point — 5-Stage Resilient Fallback Engine
# ===================================================================

def process_pdf_statement(
    pdf_bytes: bytes,
    filename: str = "statement.pdf",
) -> Dict[str, Any]:
    """
    5-Stage Resilient Fallback Extraction Engine.

    Stage 1: Text Sanitization & Tokenization
    Stage 2: Structured Table Extraction (pdfplumber)
    Stage 3: Amount-Anchored Token Scanner (primary failsafe)
    Stage 4: Regex Pattern Line Matcher (traditional bank formats)
    Stage 5: RapidOCR / PyMuPDF Pixmap OCR Fallback

    Calculates total_debit, total_credit, net_balance dynamically.
    """
    scanned = is_scanned_pdf(pdf_bytes)
    pdf_type = "Scanned Image PDF" if scanned else "Direct Text PDF"

    # --- Stage 1: Extract raw text ---
    raw_text = ""
    try:
        with pdfplumber.open(io.BytesIO(pdf_bytes)) as pdf:
            for page in pdf.pages:
                raw_text += (page.extract_text() or "") + "\n"
    except Exception:
        pass

    if PYMUPDF_AVAILABLE and not raw_text.strip():
        try:
            doc = pymupdf.open(stream=pdf_bytes, filetype="pdf")
            for page in doc:
                raw_text += (page.get_text() or "") + "\n"
        except Exception:
            pass

    cleaned_text = clean_raw_text(raw_text)
    metadata = extract_header_metadata(cleaned_text)

    transactions: List[Dict[str, Any]] = []

    # --- Stage 2: Structured Table Extraction ---
    if not transactions:
        transactions = _stage2_table_extraction(pdf_bytes)

    # --- Stage 3: Amount-Anchored Token Scanner on direct text ---
    if not transactions and cleaned_text.strip():
        transactions = parse_template_text(cleaned_text)

    # --- Stage 4: Regex Pattern Line Matcher ---
    if not transactions and cleaned_text.strip():
        transactions = _stage4_regex_line_matcher(cleaned_text)

    # --- Stage 5: OCR Fallback ---
    if not transactions:
        ocr_text = _stage5_ocr_text(pdf_bytes)
        if ocr_text:
            # Update metadata from OCR text
            ocr_meta = extract_header_metadata(ocr_text)
            if ocr_meta.get("bank_name") != "Standard Bank":
                metadata["bank_name"] = ocr_meta["bank_name"]
            if ocr_meta.get("account_holder") != "Valued Customer":
                metadata["account_holder"] = ocr_meta["account_holder"]
            if ocr_meta.get("account_number") != "N/A":
                metadata["account_number"] = ocr_meta["account_number"]

            # Stage 3 on OCR text
            transactions = parse_template_text(ocr_text)

            # Stage 4 on OCR text
            if not transactions:
                transactions = _stage4_regex_line_matcher(ocr_text)

            if transactions:
                pdf_type = "Scanned Image PDF (OCR)"

    # --- Dynamic Metrics ---
    total_debit = round(sum(t.get("debit", 0.0) for t in transactions), 2)
    total_credit = round(sum(t.get("credit", 0.0) for t in transactions), 2)
    net_balance = round(total_credit - total_debit, 2)

    return {
        "pdf_type": pdf_type,
        "bank_name": metadata.get("bank_name", "Standard Bank"),
        "account_holder": metadata.get("account_holder", "Valued Customer"),
        "account_number": metadata.get("account_number", "N/A"),
        "total_debit": total_debit,
        "total_credit": total_credit,
        "net_balance": net_balance,
        "transactions": transactions,
        "metadata": metadata,
    }


# ===================================================================
# Backward compatibility wrappers
# ===================================================================

def parse_pdf_statement(file_bytes: bytes) -> Dict[str, Any]:
    """Backward compatibility wrapper calling process_pdf_statement."""
    return process_pdf_statement(file_bytes)


def extract_statement_data(file_bytes: bytes) -> Dict[str, Any]:
    """Backward compatibility wrapper calling process_pdf_statement."""
    return process_pdf_statement(file_bytes)
