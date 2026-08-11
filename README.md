# BankIQ — Non-LLM Bank Statement Processing System

A full-stack enterprise bank statement processing and classification system built with **FastAPI** + **React/TypeScript**. Features a 5-Stage Resilient PDF Extraction Engine that processes both text-based and scanned image PDFs **without any LLM dependency**.

## Architecture

```
bankB/
├── backend/                  # FastAPI + SQLAlchemy + SQLite
│   ├── app/
│   │   ├── api/endpoints/    # Auth, Statements, Transactions, Export
│   │   ├── core/             # Security (JWT/bcrypt), Config (pydantic-settings)
│   │   ├── crud/             # Database CRUD operations
│   │   ├── models/           # SQLAlchemy ORM models
│   │   ├── schemas/          # Pydantic request/response schemas
│   │   └── services/         # PDF Extractor, Classifier, Exporter
│   ├── main.py               # FastAPI application entry point
│   ├── test_pdf.py           # CLI PDF extraction test script
│   └── requirements.txt
├── frontend/                 # React 18 + TypeScript + Vite + Tailwind CSS
│   ├── src/
│   │   ├── api/              # Axios client with JWT interceptors
│   │   ├── components/       # FileUpload, TransactionTable, StatementSummary
│   │   ├── context/          # AuthContext (JWT session management)
│   │   ├── layouts/          # DashboardLayout (persistent sidebar)
│   │   └── pages/            # Dashboard, Statements, Transactions, Rules, Exports
│   └── package.json
└── .gitignore
```

## Features

### Backend (Python 3.10+)
- **5-Stage Resilient PDF Extraction Engine:**
  - Stage 1: Text Sanitization & Tokenization
  - Stage 2: Structured Table Extraction (pdfplumber)
  - Stage 3: Amount-Anchored Token Scanner (primary failsafe)
  - Stage 4: Regex Pattern Line Matcher (traditional bank formats)
  - Stage 5: RapidOCR / EasyOCR / PyTesseract OCR Fallback
- **JWT Authentication** with bcrypt password hashing
- **Non-LLM Transaction Classification** using keyword-based rules
- **CSV/Excel Export** via the Export Vault
- **Statement CRUD** with cascading transaction deletion

### Frontend (React + TypeScript)
- **Enterprise Banking Dashboard** with persistent dark sidebar
- **High-Contrast Theme** (Obsidian Black sidebar, Warm Orange accents)
- **Protected Routes** with JWT token verification
- **File Upload** with drag-and-drop support
- **Statement Management** with View/Delete modals
- **Responsive Design** using fluid `clamp()` typography

## Quick Start

### Backend
```bash
cd backend
pip install -r requirements.txt
# Optional for scanned PDFs:
pip install pymupdf rapidocr_onnxruntime easyocr
uvicorn main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Test PDF Extraction
```bash
cd backend
python test_pdf.py "path/to/your/statement.pdf"
```

## Environment Variables

### Backend (`backend/.env`)
```env
PROJECT_NAME="BankIQ Statement Processing System"
SECRET_KEY="your-secret-key-here"
ALGORITHM="HS256"
ACCESS_TOKEN_EXPIRE_MINUTES=1440
DATABASE_URL="sqlite:///./bank_statements.db"
CORS_ORIGINS="http://localhost:5173,http://localhost:3000"
```

### Frontend (`frontend/.env`)
```env
VITE_API_BASE_URL=http://localhost:8000
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend Framework | FastAPI |
| Database | SQLite (SQLAlchemy ORM) |
| Auth | JWT (python-jose) + bcrypt |
| PDF Extraction | pdfplumber, PyMuPDF, RapidOCR |
| Frontend Framework | React 18 + TypeScript |
| Build Tool | Vite 8 |
| Styling | Tailwind CSS v4 |
| HTTP Client | Axios |
| Routing | react-router-dom v7 |

## License

MIT
