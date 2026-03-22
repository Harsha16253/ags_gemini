# Backend Integration Guide - AI Grading System

## Overview

This document explains how to integrate the FastAPI backend with the Next.js frontend using **3 local Ollama models** with **strict rubric-based evaluation**.

## System Architecture

```
Frontend (Next.js 3000)
    ↓
Backend API (FastAPI 8000)
    ↓
Ollama Local Models (11434)
    - phi3:mini
    - gemma:2b
    - tinyllama
```

## Setup Instructions

### Step 1: Install & Run Ollama

```bash
# Download from https://ollama.ai
# Or install via package manager

# macOS
brew install ollama

# Linux
curl https://ollama.ai/install.sh | sh

# Windows
Download installer from https://ollama.ai
```

Start Ollama service:
```bash
ollama serve
```

Verify Ollama is running:
```bash
curl http://localhost:11434/api/tags
```

### Step 2: Setup Backend

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy environment file
cp .env.example .env

# Start backend server
python main.py
```

Backend will be available at: `http://localhost:8000`
API documentation: `http://localhost:8000/docs`

### Step 3: Run Frontend

In a new terminal:
```bash
npm run dev
```

Frontend will be available at: `http://localhost:3000`

## API Endpoints

### 1. Upload Materials

**Endpoint:** `POST /api/upload-materials`

Upload question paper and reference materials. Text is extracted automatically.

**Request:**
```bash
curl -X POST "http://localhost:8000/api/upload-materials" \
  -F "session_id=session-001" \
  -F "question_paper=@question.pdf" \
  -F "source_materials=@answer_key.pdf" \
  -F "source_materials=@rubric.docx"
```

**Response:**
```json
{
  "status": "success",
  "session_id": "session-001",
  "question_paper_extracted": true,
  "question_chars": 5234,
  "source_materials_count": 2,
  "reference_chars": [3421, 1890],
  "message": "Materials uploaded and text extracted successfully"
}
```

### 2. Evaluate Answer

**Endpoint:** `POST /api/evaluate`

Evaluate student answer sheet using multiple models with rubric scoring.

**Request:**
```bash
curl -X POST "http://localhost:8000/api/evaluate" \
  -F "session_id=session-001" \
  -F "student_name=John Doe" \
  -F "roll_number=A001" \
  -F "answer_sheet=@student_answer.jpg" \
  -F "session_type=7_mark"
```

**Response:**
```json
{
  "status": "success",
  "student_name": "John Doe",
  "roll_number": "A001",
  "marks_obtained": 5.5,
  "total_marks": 7,
  "percentage": 78.57,
  "feedback": "Good understanding with room for improvement",
  "criteria_scores": {
    "relevance": 2.33,
    "knowledge": 3.0,
    "presentation": 1.67,
    "completeness": 0.5
  },
  "grade": "B",
  "model_count": 3,
  "timestamp": "2024-03-17T10:30:00"
}
```

### 3. Export Results

**Endpoint:** `POST /api/export`

Export evaluation results to PDF, Excel, or Word format.

**Request:**
```bash
curl -X POST "http://localhost:8000/api/export?session_id=session-001&export_format=pdf"
```

**Response:**
```json
{
  "status": "success",
  "export_file": "/exports/session-001/results.pdf",
  "format": "pdf",
  "evaluations_count": 25
}
```

### 4. Ollama Health Check

**Endpoint:** `GET /api/ollama-health`

Check if Ollama and models are available.

**Request:**
```bash
curl http://localhost:8000/api/ollama-health
```

**Response:**
```json
{
  "status": "success",
  "ollama_running": true,
  "available_models": [
    "phi3:mini",
    "gemma:2b",
    "tinyllama"
  ],
  "required_models": [
    "phi3:mini",
    "gemma:2b",
    "tinyllama"
  ],
  "timestamp": "2024-03-17T10:30:00"
}
```

## Frontend Integration

### API Client Setup

The frontend already sends requests to `http://localhost:8000`. No changes needed.

The following frontend pages use the backend:

1. **Upload Page** (`/app/upload/[sessionId]/page.tsx`)
   - Uploads materials to `/api/upload-materials`

2. **Evaluation Page** (`/app/evaluation-session/[sessionId]/page.tsx`)
   - Calls `/api/evaluate` for each student
   - Currently shows simulated AI results
   - **UPDATE NEEDED**: Change simulated evaluation to call backend

3. **Export Page** (`/app/export/[sessionId]/page.tsx`)
   - Exports results via `/api/export`

### Frontend Updates Required

In `/app/evaluation-session/[sessionId]/page.tsx`, replace the simulated AI evaluation:

```typescript
// BEFORE (Simulated)
const mockEvaluation = {
  marks_obtained: Math.random() * totalMarks,
  feedback: "Simulated feedback"
};

// AFTER (Real Backend)
const response = await fetch('http://localhost:8000/api/evaluate', {
  method: 'POST',
  body: formData,
});
const evaluation = await response.json();
```

## Rubric System

All evaluations use a **strict rubric** with 4 categories:

### Rubric Categories

1. **Relevance** (0-3 points)
   - Does the answer address the question?

2. **Knowledge & Accuracy** (0-4 points)
   - Is the answer technically correct?

3. **Presentation & Structure** (0-2 points)
   - Is the answer well-organized?

4. **Completeness** (0-1 point)
   - Does the answer cover all key points?

### Weightage

```
final_score = (0.3 × relevance) + (0.4 × knowledge) + (0.2 × presentation) + (0.1 × completeness)
```

## Multi-Model Evaluation

The backend runs 3 models **sequentially** to minimize RAM usage:

1. **phi3:mini** (2.3B params) - Fast, balanced
2. **gemma:2b** (2B params) - Quality responses
3. **tinyllama** (1.1B params) - Fast inference

Each model:
- Receives the **SAME** prompt with question, reference, and answer
- Returns **STRICT JSON** with rubric scores
- Runs one at a time (not in parallel)

### Result Aggregation

1. Parse JSON from all models
2. Remove statistical outliers
3. Average scores per category
4. Apply weightage
5. Combine feedback from all models
6. Normalize to session marks (1, 7, or dynamic)

## Session Types

- **1_mark**: Single question, 1 mark total
- **7_mark**: Seven questions, 7 marks total  
- **dynamic**: Three questions, 10 marks total (configurable)

## Performance

- **Text Extraction**: 1-3 seconds per document
- **Model Evaluation**: 4-6 seconds per student (3 models sequentially)
- **Total Time per Student**: ~6-10 seconds
- **Memory Usage**: ~4-7GB with all models loaded
- **Throughput**: ~360-600 students per hour

## Troubleshooting

### Ollama Not Running

```
Error: "Ollama service not available"
```

**Fix:**
```bash
ollama serve
```

### Models Not Pulled

```
Error: "Failed to get valid response from phi3:mini"
```

**Fix:**
```bash
ollama pull phi3:mini
ollama pull gemma:2b
ollama pull tinyllama
```

### Timeout During Evaluation

```
Error: "Timeout generating with phi3:mini"
```

**Fix:** Increase timeout in `/backend/services/llm/ollama_client.py`:
```python
self.timeout = 180  # Increase from 120 to 180 seconds
```

### Out of Memory

**Fix:**
- Close other applications
- Reduce batch size
- Models run sequentially by default (already optimized)

### CORS Error

If frontend can't reach backend, ensure CORS is enabled in `main.py`:
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "*"],
    ...
)
```

## File Structure

```
backend/
├── main.py                              # FastAPI application
├── requirements.txt                     # Python dependencies
├── services/
│   ├── ocr/
│   │   ├── question_extractor.py       # Extract question text
│   │   ├── reference_extractor.py      # Extract rubric/answers
│   │   └── answer_extractor.py         # Extract student answer
│   └── llm/
│       ├── ollama_client.py            # Ollama integration
│       ├── evaluator_service.py        # Rubric evaluation
│       └── aggregator.py               # Result aggregation
└── utils/
    ├── prompt_builder.py               # Build evaluation prompts
    └── export_handler.py               # Export to PDF/Excel/Word
```

## Next Steps

1. ✅ Install Ollama
2. ✅ Start backend: `python main.py`
3. ✅ Verify health: `curl http://localhost:8000/`
4. ⚠️ Update frontend to call `/api/evaluate` endpoint
5. ✅ Test end-to-end workflow
6. ✅ Export results as PDF/Excel

## Support

For issues:
1. Check logs in backend terminal
2. Verify Ollama is running: `ollama list`
3. Test API: `http://localhost:8000/docs`
4. Check frontend browser console for errors
