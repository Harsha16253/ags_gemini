# AI Grading System - Complete Setup Guide

## System Overview

A complete AI-powered automated grading system:
- **Frontend**: Next.js 16 React application with beautiful UI (port 3000)
- **Backend**: FastAPI with Ollama local LLM models (port 8000)
- **AI Models**: Phi3:mini, Tinyllama, Gemma:2b (runs locally, no cloud required)
- **Export**: PDF, Excel (.xlsx), Word (.docx) document generation
- **Storage**: In-memory + local file uploads (no database required)

## Prerequisites

### System Requirements
- **OS**: Windows, macOS, or Linux
- **RAM**: 16GB minimum (8GB with careful management)
- **Disk Space**: 20GB free for Ollama models + file uploads
- **Python**: 3.8 or higher
- **Node.js**: 18.17 or higher

### Software to Install

1. **Node.js & npm** → https://nodejs.org/ (LTS recommended)
2. **Python** → https://www.python.org/
3. **Ollama** → https://ollama.ai/

## Installation Steps

### Step 1: Install Ollama

Download and install from https://ollama.ai/

**Verify Installation:**
```bash
ollama --version
```

**Start Ollama Service:**
```bash
# macOS/Linux
ollama serve

# Windows
# Ollama starts automatically in background after installation
```

**Verify Models Available:**
```bash
ollama list
```

### Step 2: Setup Frontend

```bash
# Navigate to project root
cd /path/to/ai-grading-system

# Install dependencies
npm install

# Start development server (keep running in Terminal 1)
npm run dev
```

**Frontend will be at:** `http://localhost:3000`

### Step 3: Setup Backend

```bash
# Navigate to backend folder (in new Terminal 2)
cd backend

# Create Python virtual environment
python -m venv venv

# Activate virtual environment
# macOS/Linux:
source venv/bin/activate

# Windows:
venv\Scripts\activate

# Install Python dependencies
pip install -r requirements.txt

# Copy environment configuration
cp .env.example .env

# Start FastAPI server (keep running)
python main.py
```

**Backend API will be at:** `http://localhost:8000`
**Swagger UI will be at:** `http://localhost:8000/docs`

### Step 4: Verify Everything is Running

In a new Terminal 3, verify all services:

```bash
# Check frontend
curl http://localhost:3000

# Check backend health
curl http://localhost:8000/

# Check Ollama models
curl http://localhost:8000/api/ollama-health
```

All three should return successful responses.

## Complete Workflow

### 1. Create a New Session
- Open `http://localhost:3000`
- Click **"Start New Session"**
- Enter session name, subject, and exam details
- Click **"Create Session"**

### 2. Upload Materials
- **Question Paper** (REQUIRED)
  - Upload exam questions (PDF, DOC, DOCX, PPT, PPTX, TXT, or Images)
  - Maximum 50MB
  
- **Source Materials** (REQUIRED)
  - Add answer keys, rubrics, reference materials (multiple files)
  - Supported formats: PDF, DOC, DOCX, PPT, PPTX, TXT, Images
  - Click **"Add Material"** for each file
  - Minimum 1 file required
  
- **AI Generated Answers** (Optional)
  - Toggle to enable/disable AI answer generation for reference

- Click **"Create Sessions"** - Backend will extract text and prepare for evaluation

### 3. Select Session Type

Choose grading configuration:

**1-Mark Session**
- Single question worth 1 mark
- Best for: Objective/multiple-choice questions

**7-Mark Session**
- 7 questions, 1 mark each = 7 total marks
- Best for: Short-answer questions

**Dynamic Session**
- Custom number of questions and total marks
- Best for: Mixed question types

You can create multiple session types for the same materials.

### 4. Scan Answer Sheets

For each session:

1. **Add Student Sheet**
   - Student Name (required)
   - Roll Number (required)
   - Upload answer sheet (PDF or image)
   - Click **"Add Sheet"**

2. **Continue or Evaluate**
   - Click **"Add Another"** to add more students
   - Click **"Start Evaluation"** when done

### 5. AI Evaluation (Backend Processing)

The backend performs:

1. **Text Extraction**
   - Extracts text from all uploaded PDFs and images
   - Uses PaddleOCR for handwritten/scanned documents

2. **Model Evaluation** (Sequential - Low RAM)
   - Sends to **phi3:mini** (2.3B, balanced)
   - Then **gemma:2b** (2B, fast)
   - Then **tinyllama** (1.1B, ultra-fast)
   - Each model returns marks and feedback
   - Total time: ~5-6 seconds per student

3. **Result Aggregation**
   - Averages scores across models
   - Combines feedback
   - Calculates confidence scores (0-1.0)
   - Generates performance summary

4. **Returns to Frontend**
   - Shows marks obtained vs total
   - Displays percentage and grade
   - Question-wise breakdown
   - AI feedback and confidence

### 6. Review & Modify Grades

- **View AI Results** - See what each model evaluated
- **Edit Marks** - Click "Edit" to modify scores
- **Edit Feedback** - Update feedback text if needed
- **Save Changes** - Records modifications

### 7. Multi-Sheet Loop

**"Scan Next Student"**
- Takes you back to answer sheet upload
- Continue evaluating other students
- All evaluations saved

**"Exit Evaluation"**
- Breaks the loop
- Takes you to export page

### 8. Export Results

**Choose Format:**

**PDF Report**
- Professional formatted document
- Includes summary table
- Detailed evaluation for each student
- Question-wise scores
- Grades and feedback

**Excel Spreadsheet (.xlsx)**
- Main sheet with all student data
- Additional detailed sheet with question-wise breakdown
- Sortable and filterable columns
- Ready for further analysis

**Word Document (.docx)**
- Formatted report
- Student evaluation summaries
- Question-wise scores table
- Suitable for sharing

**Export Includes:**
- Student name and roll number
- Marks obtained and total marks
- Percentage score
- Calculated grade (A+, A, B, C, D, F)
- AI feedback and comments
- Question-wise breakdown
- Summary statistics

## Backend Architecture

### Project Structure
```
backend/
├── main.py                          # FastAPI application (288 lines)
├── requirements.txt                 # Python dependencies
├── .env.example                     # Environment config template
├── README.md                         # Backend documentation
│
├── services/
│   ├── ocr/
│   │   ├── __init__.py
│   │   └── text_extractor.py       # Extracts text from PDF/images (139 lines)
│   │
│   └── llm/
│       ├── __init__.py
│       ├── ollama_client.py        # Ollama API integration (194 lines)
│       ├── evaluator_service.py    # Evaluation logic (162 lines)
│       └── aggregator.py           # Result aggregation (130 lines)
│
└── utils/
    ├── __init__.py
    ├── prompt_builder.py           # Prompt construction (90 lines)
    ├── response_parser.py          # JSON parsing (156 lines)
    └── export_handler.py           # PDF/Excel/Word export (340 lines)
```

### API Endpoints

#### 1. Health Check
```
GET /
GET /api/ollama-health

Returns:
{
  "status": "healthy" / true,
  "available_models": ["phi3:mini", "tinyllama", "gemma:2b"],
  "timestamp": "2024-03-17T10:30:00"
}
```

#### 2. Upload Materials
```
POST /api/upload-materials
Content-Type: multipart/form-data

Parameters:
- session_id (string): Unique session identifier
- question_paper (file): PDF/DOC/Image of questions
- source_materials (file[]): Multiple answer key/rubric files

Response:
{
  "status": "success",
  "session_id": "session-123",
  "question_paper_extracted": true,
  "source_materials_count": 2,
  "message": "Materials uploaded and processed successfully"
}
```

#### 3. Evaluate Answer Sheet
```
POST /api/evaluate
Content-Type: multipart/form-data

Parameters:
- session_id (string): Session identifier
- student_name (string): Student's full name
- roll_number (string): Student's roll/registration number
- answer_sheet (file): Student's answer sheet (PDF/Image)
- session_type (string): "1_mark", "7_mark", or "dynamic"

Response:
{
  "student_name": "John Doe",
  "roll_number": "A001",
  "marks_obtained": 6.5,
  "total_marks": 7.0,
  "percentage": 92.86,
  "feedback": "Excellent performance! Strong grasp of concepts.",
  "question_wise_scores": [
    {
      "question_number": 1,
      "marks_obtained": 1.0,
      "marks_total": 1.0,
      "feedback": "Good Answer",
      "model_scores": [1.0, 1.0, 0.9],
      "confidence": 0.97
    },
    ...
  ],
  "model_details": {
    "models_used": ["phi3:mini", "gemma:2b", "tinyllama"],
    "average_confidence": 0.87,
    "num_questions": 7
  },
  "timestamp": "2024-03-17T10:30:00"
}
```

#### 4. Export Results
```
POST /api/export
Content-Type: application/json

Body:
{
  "session_id": "session-123",
  "student_evaluations": [
    {
      "student_name": "John Doe",
      "roll_number": "A001",
      "marks_obtained": 6.5,
      "total_marks": 7,
      "percentage": 92.86,
      "feedback": "...",
      "question_wise_scores": [...]
    },
    ...
  ],
  "export_format": "pdf" | "excel" | "docx",
  "subject": "Mathematics",
  "session_name": "Midterm 2024"
}

Returns: File (PDF, XLSX, or DOCX)
```

## Configuration

### Environment Variables (.env)

```bash
# FastAPI Configuration
ENVIRONMENT=development
DEBUG=True

# Ollama Configuration
OLLAMA_URL=http://localhost:11434
OLLAMA_MODELS=phi3:mini,tinyllama,gemma:2b
OLLAMA_TIMEOUT=120

# API Configuration
API_HOST=0.0.0.0
API_PORT=8000
FRONTEND_URL=http://localhost:3000

# Storage
UPLOAD_DIR=uploads
EXPORT_DIR=exports

# Logging
LOG_LEVEL=INFO
```

## How the AI Evaluation Works

### Evaluation Pipeline

1. **Text Extraction (1-3 seconds)**
   - Question paper OCR → extracts questions
   - Source materials OCR → extracts answer key/rubric
   - Student answer sheet OCR → extracts student answers
   - All text preprocessed and cleaned

2. **Prompt Construction**
   - Builds structured prompt with:
     - Question text
     - Reference answers
     - Student's answer
     - Session type and marks
   - Prompt optimized for Ollama models

3. **Sequential Model Evaluation (4-6 seconds)**
   - **Model 1: phi3:mini** → Returns marks & feedback
   - **Model 2: gemma:2b** → Returns marks & feedback
   - **Model 3: tinyllama** → Returns marks & feedback
   - Models run one-at-a-time to minimize RAM usage

4. **Response Parsing**
   - Extracts JSON from model responses
   - Handles non-JSON text gracefully
   - Validates structure
   - Falls back if parsing fails

5. **Result Aggregation**
   - Averages scores across models
   - Combines feedback from all models
   - Calculates confidence score (based on model agreement)
   - Generates performance summary

6. **Grade Assignment**
   - 90%+: A+ (Excellent)
   - 80-89%: A (Good)
   - 70-79%: B (Fair)
   - 60-69%: C (Satisfactory)
   - 50-59%: D (Below Average)
   - <50%: F (Failing)

## Model Information

### phi3:mini (2.3B parameters)
- **Speed**: ~2 seconds per evaluation
- **Quality**: Balanced, general knowledge
- **Memory**: ~2.3GB
- **Best for**: Understanding and reasoning

### gemma:2b (2B parameters)
- **Speed**: ~1.5 seconds per evaluation
- **Quality**: Fast, high-quality responses
- **Memory**: ~2GB
- **Best for**: Quick, accurate assessments

### tinyllama (1.1B parameters)
- **Speed**: ~1 second per evaluation
- **Quality**: Lightweight, reasonable accuracy
- **Memory**: ~1.1GB
- **Best for**: Ultra-fast processing on low-RAM systems

**Total Evaluation Time**: ~5-6 seconds per student (all 3 models)

## Troubleshooting

### Issue: "Ollama not running"
```bash
# Start Ollama
ollama serve

# Verify models
ollama list
```

### Issue: "Module not found" error
```bash
# Make sure virtual environment is activated
source venv/bin/activate  # macOS/Linux
venv\Scripts\activate      # Windows

# Reinstall dependencies
pip install -r requirements.txt
```

### Issue: "Model download failed"
```bash
# Check internet connection
# Pull model manually
ollama pull phi3:mini
ollama pull gemma:2b
ollama pull tinyllama

# Check disk space (need ~10GB)
df -h
```

### Issue: "Out of Memory" during evaluation
```bash
# Close unnecessary applications
# Increase swap/virtual memory
# Models already run sequentially to minimize RAM
# If still failing, run on machine with 16GB+ RAM
```

### Issue: "PDF extraction failed"
```bash
# Install poppler-utils (required for PDF processing)
# macOS
brew install poppler

# Ubuntu/Debian
sudo apt-get install poppler-utils

# Windows: Download from
# https://github.com/oschwartz10612/poppler-windows/releases
```

### Issue: "Frontend can't reach backend"
```bash
# Verify backend is running
curl http://localhost:8000/

# Check firewall allows port 8000
# CORS is enabled in main.py for localhost:3000
```

### Issue: "Timeout during evaluation"
```bash
# Increase timeout in .env
OLLAMA_TIMEOUT=180

# Check system resources
# Reduce answer sheet file size
```

## Performance Optimization

### For Better Performance
- Keep Ollama running in background (don't restart)
- Pre-load models by running one evaluation first
- Close other applications
- Use SSD for file storage
- Ensure good internet for first-time model pulls

### For Low RAM Systems (8GB)
- Close other applications
- Increase swap space
- Models already run sequentially (not parallel)
- Consider running backend on different machine
- Reduce upload file sizes

## Terminal Setup (Recommended)

**Terminal 1: Start Ollama**
```bash
ollama serve
```

**Terminal 2: Start Backend**
```bash
cd backend
source venv/bin/activate
python main.py
```

**Terminal 3: Start Frontend**
```bash
npm run dev
```

**Terminal 4: Test API (optional)**
```bash
curl http://localhost:8000/api/ollama-health
```

Then open: `http://localhost:3000`

## File Uploads & Storage

- **Upload Directory**: `backend/uploads/` (temporary, auto-cleaned on shutdown)
- **Export Directory**: `backend/exports/` (generated PDFs, Excel, Word files)
- **Max File Size**: 50MB per file
- **Supported Formats**: PDF, DOC, DOCX, PPT, PPTX, TXT, PNG, JPG, BMP, GIF

## Production Deployment

### Using Gunicorn (Linux/macOS)
```bash
pip install gunicorn
gunicorn -w 1 -k uvicorn.workers.UvicornWorker main:app --bind 0.0.0.0:8000
```

### Using Docker
```dockerfile
FROM python:3.10
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["python", "main.py"]
```

```bash
docker build -t ai-grading-backend .
docker run -p 8000:8000 ai-grading-backend
```

### Using PM2 (Keep running)
```bash
npm install -g pm2
pm2 start main.py --name "ai-grading-backend" --interpreter python
pm2 save
pm2 startup
```

## Support & Documentation

- **Backend Docs**: `backend/README.md`
- **API Swagger**: `http://localhost:8000/docs`
- **Project Summary**: `PROJECT_SUMMARY.md`
- **Quick Start**: `QUICKSTART.md`

## Quick Reference

| Component | Port | Command |
|-----------|------|---------|
| Ollama | 11434 | `ollama serve` |
| FastAPI Backend | 8000 | `python main.py` |
| Next.js Frontend | 3000 | `npm run dev` |
| Swagger API Docs | 8000/docs | http://localhost:8000/docs |
| Frontend App | 3000 | http://localhost:3000 |

## Next Steps

1. ✅ Install Ollama
2. ✅ Setup backend and frontend
3. ✅ Run all three (Ollama, FastAPI, Next.js)
4. ✅ Visit http://localhost:3000
5. ✅ Create a test session with sample materials
6. ✅ Upload answer sheets and evaluate
7. ✅ Export results to PDF/Excel/Word
8. ✅ Review `backend/README.md` for advanced configuration
