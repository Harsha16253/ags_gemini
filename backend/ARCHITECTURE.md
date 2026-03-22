# System Architecture

## High-Level Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    Next.js Frontend (Port 3000)              │
│  (Upload Form, Results Display, Export Buttons)             │
└──────────────────────────┬──────────────────────────────────┘
                           │
                    HTTP/CORS (Port 8000)
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                  FastAPI Backend (Port 8000)                │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  API Endpoints                                        │  │
│  │  - POST /api/upload-materials                        │  │
│  │  - POST /api/evaluate                                │  │
│  │  - POST /api/export                                  │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Text Extraction Layer                                │  │
│  │  - PDF Extraction (PyPDF2)                           │  │
│  │  - DOCX/PPTX Parsing                                │  │
│  │  - Image OCR (Tesseract)                            │  │
│  │  - TXT Reading                                       │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Session Storage (In-Memory)                          │  │
│  │  - Question Paper Text                               │  │
│  │  - Source Materials                                  │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  AI Evaluation Layer                                  │  │
│  │  - Prompt Building                                   │  │
│  │  - Gemini API Integration                            │  │
│  │  - Response Parsing                                  │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Marks Calculation & Grading                          │  │
│  │  - Rubric Score → Session Marks                      │  │
│  │  - Percentage Calculation                            │  │
│  │  - Grade Assignment                                  │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Export Layer                                         │  │
│  │  - Excel (.xlsx)                                     │  │
│  │  - PDF                                               │  │
│  │  - Word (.docx)                                      │  │
│  └──────────────────────────────────────────────────────┘  │
└──────────────────────────┬───────────────────────────────────┘
                           │
                    HTTPS/API (Internet)
                           │
                           ▼
    ┌──────────────────────────────────────┐
    │    Google Generative AI - Gemini     │
    │           (Free Tier API)            │
    │   - Prompt Processing                │
    │   - Rubric Scoring                   │
    │   - Feedback Generation              │
    └──────────────────────────────────────┘
```

## Detailed Component Architecture

### 1. Text Extraction Layer

```
Input Files (PDF, DOCX, PPTX, TXT, Images)
         │
         ├─→ PDF Format
         │     └─→ PyPDF2.PdfReader
         │         └─→ Extract Text per Page
         │
         ├─→ DOCX Format
         │     └─→ python-docx.Document
         │         └─→ Extract Paragraphs
         │
         ├─→ PPTX Format
         │     └─→ python-pptx.Presentation
         │         └─→ Extract Text from Slides
         │
         ├─→ Image Format (JPG, PNG, BMP, GIF)
         │     └─→ Tesseract OCR
         │         └─→ Image Text Recognition
         │
         └─→ TXT Format
               └─→ Direct UTF-8 Decoding
                   └─→ Return Text

Result: Clean, Extracted Text
```

### 2. API Request Flow

```
Upload Materials Request
    │
    ├─ SessionMaterials Storage
    │   ├─ Question Paper
    │   └─ Source Materials
    │
    └─ Return: Session ID

Evaluate Answer Request
    │
    ├─ Retrieve Session Data
    ├─ Extract Answer Text
    ├─ Build Evaluation Prompt
    │
    ├─ Gemini API Call
    │   ├─ Send: Question + References + Answer
    │   └─ Receive: Rubric Scores
    │
    ├─ Parse Response
    │   ├─ Relevance (0-3)
    │   ├─ Knowledge (0-4)
    │   ├─ Presentation (0-2)
    │   └─ Completeness (0-1)
    │
    ├─ Calculate Marks
    │   ├─ Rubric Score → Session Marks
    │   ├─ Calculate Percentage
    │   └─ Assign Grade
    │
    └─ Return: Full Evaluation

Export Request
    │
    ├─ Collect Evaluations
    ├─ Format Data
    │
    ├─ Excel Generation (openpyxl)
    ├─ PDF Generation (ReportLab)
    └─ Word Generation (python-docx)

    └─ Return: File Download
```

### 3. Evaluation Pipeline

```
Question Paper
    ↓
[TEXT EXTRACTION]
    ↓
Extracted Question Text
    │
    ├─ Source Material 1
    │      ↓
    │  [TEXT EXTRACTION]
    │      ↓
    │  Extracted Source Text 1
    │
    ├─ Source Material 2
    │      ↓
    │  [TEXT EXTRACTION]
    │      ↓
    │  Extracted Source Text 2
    │
    └─ Combined Source References

Student Answer
    ↓
[TEXT EXTRACTION]
    ↓
Extracted Answer Text
    │
    ├─ Relevance (0-3)
    │  "Does it address the question?"
    │
    ├─ Knowledge (0-4)
    │  "Is it accurate and complete?"
    │
    ├─ Presentation (0-2)
    │  "Is it well-organized?"
    │
    └─ Completeness (0-1)
       "Does it cover all points?"

GEMINI AI EVALUATION
    │
    ├─ Prompt: Question + Source + Answer
    │           + Rubric Criteria
    │
    └─ Response: JSON with Scores

JSON Response Parsing
    │
    ├─ Relevance Score (0-3)
    ├─ Knowledge Score (0-4)
    ├─ Presentation Score (0-2)
    ├─ Completeness Score (0-1)
    ├─ Feedback Text
    └─ Total Rubric Score (0-10)

MARKS CALCULATION
    │
    ├─ For 1-mark question:
    │  Marks = (Rubric / 10) × 1
    │
    ├─ For 7-mark question:
    │  Marks = (Rubric / 10) × 7
    │
    └─ For 10-mark question:
       Marks = Rubric Score

GRADE ASSIGNMENT
    │
    ├─ 90-100%: A+
    ├─ 80-89%:  A
    ├─ 70-79%:  B
    ├─ 60-69%:  C
    ├─ 50-59%:  D
    └─ <50%:    F

FINAL RESULT
    │
    ├─ Student Name
    ├─ Roll Number
    ├─ Marks Obtained
    ├─ Total Marks
    ├─ Percentage
    ├─ Grade
    ├─ Feedback
    └─ Criteria Breakdown
```

### 4. File Structure

```
backend/
│
├── MAIN APPLICATION
│   └── main.py (700+ lines)
│       ├── Text Extraction Functions (6)
│       ├── Gemini Integration (4)
│       ├── Mark Calculation (3)
│       ├── API Endpoints (5)
│       └── Export Functions (3)
│
├── CONFIGURATION
│   ├── requirements.txt (13 packages)
│   └── .env (API key)
│
├── STARTUP SCRIPTS
│   ├── start.sh (Linux/macOS)
│   └── start.bat (Windows)
│
└── DOCUMENTATION
    ├── README.md (Full guide)
    ├── QUICK_START.md (5 min setup)
    ├── DEPLOYMENT.md (Production)
    ├── INTEGRATION.md (Frontend)
    ├── PROJECT_SUMMARY.md (Overview)
    └── ARCHITECTURE.md (This file)
```

### 5. Database Schema (In-Memory)

```
session_storage = {
    "session-id": {
        session_id: string
        question_paper_text: string (extracted)
        source_materials_text: string (combined)
    },
    ...
}

Result Storage (Optional - for export):
exports/
├── evaluations_session-1.xlsx
├── evaluations_session-1.pdf
└── evaluations_session-1.docx
```

## Data Flow Diagram

```
┌─────────────────┐
│ Upload Materials│
└────────┬────────┘
         │
         ▼
┌──────────────────────────┐
│ Extract Text from Files  │
│  PDF → PyPDF2            │
│  DOCX → python-docx      │
│  PPTX → python-pptx      │
│  IMG → Tesseract OCR     │
│  TXT → UTF-8 Decode      │
└────────┬─────────────────┘
         │
         ▼
┌──────────────────────────┐
│ Store in Session Memory  │
│  - Question Text         │
│  - Reference Materials   │
└────────┬─────────────────┘
         │
    ╔════╩════════════════════════════════╗
    │                                     │
    ▼                                     ▼
┌─────────────────────┐        ┌──────────────────────┐
│ Upload Student Ans. │        │ Export Results       │
└────────┬────────────┘        │ (Excel/PDF/Word)     │
         │                     └──────────────────────┘
         ▼
┌──────────────────────────┐
│ Extract Answer Text      │
└────────┬─────────────────┘
         │
         ▼
┌──────────────────────────┐
│ Build Gemini Prompt      │
│  + Question              │
│  + References            │
│  + Answer                │
│  + Rubric Criteria       │
└────────┬─────────────────┘
         │
         ▼
    ┌────────────────────────┐
    │  GEMINI API REQUEST    │
    │ (Internet → Google AI) │
    └────────────────────────┘
         │
         ▼
    ┌────────────────────────┐
    │  GEMINI API RESPONSE   │
    │  (JSON with Scores)    │
    └────────────────────────┘
         │
         ▼
┌──────────────────────────┐
│ Parse JSON Response      │
│  - Relevance Score       │
│  - Knowledge Score       │
│  - Presentation Score    │
│  - Completeness Score    │
│  - Feedback Text         │
└────────┬─────────────────┘
         │
         ▼
┌──────────────────────────┐
│ Calculate Marks          │
│ Rubric Score → Marks     │
│ Calculate Percentage     │
│ Assign Grade             │
└────────┬─────────────────┘
         │
         ▼
┌──────────────────────────┐
│ Return Full Evaluation   │
│  - Student Name          │
│  - Roll Number           │
│  - Marks Obtained        │
│  - Total Marks           │
│  - Percentage            │
│  - Grade                 │
│  - Feedback              │
│  - Criteria Breakdown    │
└──────────────────────────┘
```

## Technology Stack

```
Backend Framework
├── FastAPI (Web Framework)
├── Uvicorn (ASGI Server)
└── Python 3.8+ (Runtime)

AI Integration
├── google-generativeai (SDK)
└── Gemini Pro (Model)

Document Processing
├── PyPDF2 (PDF Extraction)
├── python-docx (DOCX Parsing)
├── python-pptx (PPTX Parsing)
├── pytesseract (OCR)
└── Pillow (Image Processing)

Export
├── openpyxl (Excel)
├── ReportLab (PDF)
└── python-docx (Word)

Utilities
├── Pydantic (Validation)
├── python-dotenv (Config)
└── python-multipart (File Upload)
```

## Performance Characteristics

```
Text Extraction:
  PDF (10 pages): ~1-2 seconds
  DOCX (10 pages): ~0.5-1 second
  Image (OCR): ~2-5 seconds
  Avg: 1-3 seconds

Gemini Evaluation:
  Small answer (<500 words): ~5-8 seconds
  Medium answer (500-1000 words): ~8-12 seconds
  Large answer (>1000 words): ~12-15 seconds
  Avg: 5-15 seconds

Mark Calculation:
  All calculations: <0.1 seconds

Export Generation:
  Excel (10 students): ~0.5 seconds
  PDF (10 students): ~1-2 seconds
  Word (10 students): ~0.5 seconds

Total Workflow (Per Student):
  Single evaluation: ~8-20 seconds
  Batch (10 students): ~80-200 seconds
```

## Scalability Considerations

### Current (In-Memory Session Storage)
- Single server deployment
- Works for: Small to medium institutions
- Limitation: Sessions lost on restart

### For Scale (Recommended Upgrades)
1. **Database** (PostgreSQL/MongoDB)
   - Replace session_storage dict
   - Persistent session data
   - Multi-server support

2. **Distributed Cache** (Redis)
   - Cache extracted materials
   - Reduce re-extraction time
   - Session management across servers

3. **Queue System** (Celery/RabbitMQ)
   - Async evaluation processing
   - Batch processing
   - Better resource utilization

4. **Load Balancing**
   - Multiple backend instances
   - Nginx reverse proxy
   - Distributed evaluation

## Security Architecture

```
Input Validation
├── File Type Checking
├── File Size Limits
└── Content Validation

API Key Management
├── .env file (not in code)
├── Environment variables
└── No hardcoding

CORS Configuration
├── Restrict to frontend origin
├── Allow frontend domain
└── Validate requests

Error Handling
├── No sensitive info exposure
├── Logging without PII
└── User-friendly messages

Data Protection
├── Temporary file handling
├── Export cleanup
└── No persistent storage (optional)
```

## Deployment Architecture

```
Local Development
├── Single process
├── Port 8000
└── In-memory storage

Docker
├── Containerized app
├── Tesseract included
└── Environment variables

Production Server (Gunicorn)
├── 4 worker processes
├── Reverse proxy (Nginx)
├── SSL/TLS (HTTPS)
└── Systemd service

Cloud (Google Cloud Run)
├── Serverless execution
├── Auto-scaling
├── Global CDN
└── Pay-per-request

Cloud (Heroku)
├── Git push to deploy
├── Automatic buildpacks
├── Dyno scaling
└── Free tier available
```

## Monitoring & Logging

```
Application Logs
├── Startup
├── File Uploads
├── Evaluations
├── Exports
└── Errors

Metrics to Monitor
├── Request count
├── Response time
├── Error rate
├── Memory usage
├── CPU usage
└── API quota usage

Health Checks
├── /api/health endpoint
├── Service availability
├── API connectivity
└── Resource status
```

---

This architecture supports rapid development, easy deployment, and simple scaling. All components are contained in a single `main.py` for easy understanding and modification.
