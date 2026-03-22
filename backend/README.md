# AI Grading System Backend

Production-ready FastAPI backend for automated answer sheet evaluation using Google Gemini AI.

## Features

- **Multi-Format File Support**: PDF, DOCX, PPT, PPTX, TXT, PNG, JPG, BMP, GIF
- **Intelligent Text Extraction**: Automatic OCR for images and scanned documents
- **Google Gemini Integration**: Uses free tier Gemini Pro API for evaluation
- **Rubric-Based Scoring**: 
  - Relevance (0-3 points)
  - Knowledge & Accuracy (0-4 points)
  - Presentation & Structure (0-2 points)
  - Completeness (0-1 point)
- **Export Formats**: Excel, PDF, and Word documents
- **Session-Based Management**: Store and retrieve evaluation materials per session
- **Grade Assignment**: Automatic grade calculation (A+ to F)
- **CORS Enabled**: Ready for Next.js frontend integration

## Quick Start

### Prerequisites

- Python 3.8+
- pip
- Internet connection (for Gemini API)

### Installation

1. **Install dependencies**
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

2. **Verify .env file**
   ```bash
   cat .env
   # Should contain: GEMINI_API_KEY=AIzaSyBzKOHs8Iy_eM4XCw4gPgGbkjWFJDMIG9U
   ```

3. **Run backend**
   ```bash
   python main.py
   ```
   
   Backend will start on `http://localhost:8000`

4. **Verify it's working**
   ```bash
   curl http://localhost:8000/api/health
   # Should return: {"status": "healthy", "timestamp": "..."}
   ```

## API Endpoints

### 1. Upload Materials
```
POST /api/upload-materials
Content-Type: multipart/form-data

Parameters:
- session_id: string (unique session identifier)
- question_paper: file (PDF/Image of questions)
- source_materials: file[] (rubrics, answer keys, references)

Response:
{
  "status": "success",
  "session_id": "session-123",
  "message": "Question paper and 3 source material(s) uploaded and processed",
  "question_paper_chars": 5000,
  "source_materials_count": 3
}
```

### 2. Evaluate Answer Sheet
```
POST /api/evaluate
Content-Type: multipart/form-data

Parameters:
- session_id: string
- student_name: string
- roll_number: string
- answer_sheet: file (Student's answer paper)
- session_type: "1_mark" | "7_mark" | "dynamic"

Response:
{
  "student_name": "John Doe",
  "roll_number": "A001",
  "marks_obtained": 8.5,
  "total_marks": 10,
  "percentage": 85.0,
  "feedback": "Good understanding with room for improvement",
  "criteria_scores": {
    "relevance": 2.5,
    "knowledge": 3.2,
    "presentation": 1.8,
    "completeness": 1.0
  },
  "grade": "A",
  "timestamp": "2024-03-21T10:30:00"
}
```

### 3. Export Results
```
POST /api/export
Content-Type: multipart/form-data

Parameters:
- session_id: string
- evaluations: JSON string of evaluation objects
- export_format: "excel" | "pdf" | "docx"

Returns: File download (Excel, PDF, or Word)
```

## Project Structure

```
backend/
├── main.py              # FastAPI application (all logic)
├── requirements.txt     # Python dependencies
├── .env                 # API key configuration
└── README.md            # This file
```

## Configuration

### Environment Variables (.env)

```
GEMINI_API_KEY=AIzaSyBzKOHs8Iy_eM4XCw4gPgGbkjWFJDMIG9U
```

## How It Works

### Evaluation Pipeline

1. **Upload Phase**
   - Question paper and source materials uploaded
   - Text automatically extracted from all file types
   - Stored in session for reuse

2. **Text Extraction**
   - PDFs: Native text extraction (PyPDF2)
   - DOCX/PPT: Document parsing (python-docx, python-pptx)
   - Images/Scanned PDFs: Tesseract OCR
   - TXT: Direct reading

3. **Gemini Evaluation**
   - Prompt built with extracted question, references, and student answer
   - Sent to Gemini Pro model (free tier)
   - Model returns rubric scores (relevance, knowledge, presentation, completeness)

4. **Mark Calculation**
   - Rubric scores (total 10) mapped to session marks:
     - 1-mark session: rubric_score / 10 × 1
     - 7-mark session: rubric_score / 10 × 7
     - Dynamic (10-mark): rubric_score as is
   - Percentage and grade calculated

5. **Result Export**
   - Export evaluations to Excel, PDF, or Word
   - Includes rubric scores, marks, grades, and feedback

## Marks Calculation Formula

```
Total Rubric Score = Relevance + Knowledge + Presentation + Completeness
                   = (0-3) + (0-4) + (0-2) + (0-1)
                   = 0-10

Marks for Session = (Total Rubric Score / 10) × Total Session Marks

Example:
Rubric Score: 7.5 out of 10
Session: 7-mark
Marks Obtained: (7.5 / 10) × 7 = 5.25 out of 7
```

## Rubric Details

### Relevance (0-3 points)
How well does the answer address the question?
- **3**: Highly relevant, directly addresses all aspects
- **2**: Mostly relevant with minor irrelevance
- **1**: Partially relevant, contains some off-topic content
- **0**: Not relevant or completely off-topic

### Knowledge & Accuracy (0-4 points)
Is the answer accurate and demonstrates understanding?
- **4**: Accurate, detailed, demonstrates deep understanding
- **3**: Mostly accurate, good understanding
- **2**: Partially accurate, some conceptual gaps
- **1**: Minimal accuracy, major gaps
- **0**: Completely inaccurate

### Presentation & Structure (0-2 points)
Is it well-organized and clearly written?
- **2**: Well-organized, clear language, logical flow
- **1**: Somewhat organized, mostly clear but could be better
- **0**: Poorly organized, unclear or confusing

### Completeness (0-1 point)
Does it cover all key points?
- **1**: Complete answer, covers all key elements
- **0**: Incomplete, missing key elements

## File Format Support

### Supported Formats
- **Documents**: PDF, DOCX, DOC, PPTX, PPT, TXT
- **Images**: PNG, JPG, JPEG, BMP, GIF
- **Maximum file size**: No limit (Gemini API handles large files)

### Text Extraction Methods
- **PDF**: PyPDF2 (native text extraction)
- **DOCX/PPT**: python-docx, python-pptx
- **Images**: Tesseract OCR (pytesseract)
- **TXT**: Direct UTF-8 decoding

## Troubleshooting

### 1. "GEMINI_API_KEY not found"
**Solution**: Verify .env file exists and contains the API key
```bash
cat backend/.env
# Should show: GEMINI_API_KEY=AIzaSyBzKOHs8Iy_eM4XCw4gPgGbkjWFJDMIG9U
```

### 2. "Failed to extract text from document"
**Solution**: 
- Ensure file is readable and not corrupted
- For PDFs: Try converting to image and re-uploading
- For images: Ensure text is clear and legible

### 3. "Evaluation failed" error
**Solution**:
- Check Gemini API key is valid
- Verify internet connection
- Check if daily API quota exceeded
- Re-extract text from materials

### 4. Tesseract not found (OCR error)
**Solution**: Install Tesseract separately
```bash
# Ubuntu/Debian
sudo apt-get install tesseract-ocr

# macOS
brew install tesseract

# Windows
# Download from: https://github.com/UB-Mannheim/tesseract/wiki
```

### 5. Export file not created
**Solution**:
- Ensure /exports directory exists (auto-created)
- Check write permissions in project directory
- Verify evaluations were completed before export

## Performance

- **Text Extraction**: 1-3 seconds (depends on document size)
- **Gemini Evaluation**: 5-15 seconds (depends on document length)
- **Mark Calculation**: < 1 second
- **Export Generation**: 1-2 seconds
- **Total Time per Student**: ~8-20 seconds

## Security

- Gemini API key stored in .env (not in code)
- CORS enabled for localhost:3000 and localhost:8000
- No database - in-memory session storage
- File validation before processing
- Error handling without exposing sensitive info

## Deployment

### Local Deployment
```bash
python main.py
```

### Production with Gunicorn
```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:8000 main:app
```

### Docker Deployment
```dockerfile
FROM python:3.10
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
RUN apt-get update && apt-get install -y tesseract-ocr
COPY . .
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

## Development

### Enable Debug Logging
```python
import logging
logging.basicConfig(level=logging.DEBUG)
```

### Test Endpoints
```bash
# Health check
curl http://localhost:8000/

# API health
curl http://localhost:8000/api/health
```

### View Swagger UI
```
http://localhost:8000/docs
```

## Support

For issues:
1. Check logs: `python main.py` (output shows errors)
2. Verify Gemini API key in .env
3. Test with simple files first
4. Check file format support
5. Verify internet connection

## License

MIT
