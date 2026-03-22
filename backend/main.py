import os
import json
import logging
import re
from typing import List, Dict, Optional
from io import BytesIO
from datetime import datetime

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
import google.generativeai as genai
from dotenv import load_dotenv

# Text extraction imports
import PyPDF2
from docx import Document
from PIL import Image
import pytesseract

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Load environment variables
load_dotenv()
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    raise ValueError("GEMINI_API_KEY not found in .env file")

# Configure Gemini
genai.configure(api_key=GEMINI_API_KEY)

# Initialize FastAPI
app = FastAPI(
    title="AI Grading System",
    description="Automated answer sheet evaluation using Google Gemini",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:8000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models
class SessionMaterials(BaseModel):
    session_id: str
    question_paper_text: str
    source_materials_text: str

class EvaluationResponse(BaseModel):
    student_name: str
    roll_number: str
    marks_obtained: float
    total_marks: int
    percentage: float
    feedback: str
    criteria_scores: Dict[str, float]
    grade: str
    timestamp: str

# Global storage for session materials
session_storage: Dict[str, SessionMaterials] = {}

# ==================== TEXT EXTRACTION ====================

def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extract text from PDF file"""
    try:
        pdf_file = BytesIO(file_bytes)
        pdf_reader = PyPDF2.PdfReader(pdf_file)
        text = ""
        for page_num in range(len(pdf_reader.pages)):
            page = pdf_reader.pages[page_num]
            text += page.extract_text() + "\n"
        return text.strip()
    except Exception as e:
        logger.warning(f"PDF extraction error: {e}")
        return ""

def extract_text_from_docx(file_bytes: bytes) -> str:
    """Extract text from DOCX file"""
    try:
        doc = Document(BytesIO(file_bytes))
        text = "\n".join([para.text for para in doc.paragraphs])
        return text.strip()
    except Exception as e:
        logger.warning(f"DOCX extraction error: {e}")
        return ""

def extract_text_from_image(file_bytes: bytes) -> str:
    """Extract text from image using OCR"""
    try:
        image = Image.open(BytesIO(file_bytes))
        text = pytesseract.image_to_string(image)
        return text.strip()
    except Exception as e:
        logger.warning(f"OCR extraction error: {e}")
        return ""

def extract_text_from_pptx(file_bytes: bytes) -> str:
    """Extract text from PowerPoint file"""
    try:
        from pptx import Presentation
        prs = Presentation(BytesIO(file_bytes))
        text = ""
        for slide in prs.slides:
            for shape in slide.shapes:
                if hasattr(shape, "text"):
                    text += shape.text + "\n"
        return text.strip()
    except Exception as e:
        logger.warning(f"PPTX extraction error: {e}")
        return ""

def extract_text_from_txt(file_bytes: bytes) -> str:
    """Extract text from TXT file"""
    try:
        return file_bytes.decode('utf-8').strip()
    except Exception as e:
        logger.warning(f"TXT extraction error: {e}")
        return ""

def extract_text_from_file(file: UploadFile, file_bytes: bytes) -> str:
    """Route to appropriate text extractor based on file type"""
    filename_lower = file.filename.lower()
    
    if filename_lower.endswith('.pdf'):
        return extract_text_from_pdf(file_bytes)
    elif filename_lower.endswith(('.docx', '.doc')):
        return extract_text_from_docx(file_bytes)
    elif filename_lower.endswith(('.png', '.jpg', '.jpeg', '.bmp', '.gif')):
        return extract_text_from_image(file_bytes)
    elif filename_lower.endswith(('.pptx', '.ppt')):
        return extract_text_from_pptx(file_bytes)
    elif filename_lower.endswith('.txt'):
        return extract_text_from_txt(file_bytes)
    else:
        logger.warning(f"Unsupported file type: {file.filename}")
        return ""

# ==================== GEMINI EVALUATION ====================

def build_evaluation_prompt(
    question_text: str,
    source_text: str,
    answer_text: str,
    session_type: str
) -> str:
    """Build evaluation prompt for Gemini"""
    
    total_marks = 10 if session_type == "dynamic" else (1 if session_type == "1_mark" else 7)
    
    prompt = f"""You are an expert educator evaluating student answers based on a strict rubric.

EVALUATION RUBRIC (4 criteria):
1. RELEVANCE (0-3 points): Does the answer directly address the question?
   - 3: Highly relevant, directly addresses all aspects
   - 2: Mostly relevant with minor irrelevance
   - 1: Partially relevant, some off-topic content
   - 0: Not relevant or off-topic

2. KNOWLEDGE & ACCURACY (0-4 points): Is the answer accurate and demonstrates understanding?
   - 4: Accurate, detailed, demonstrates deep understanding
   - 3: Mostly accurate, good understanding
   - 2: Partially accurate, conceptual gaps
   - 1: Minimal accuracy, major gaps
   - 0: Completely inaccurate

3. PRESENTATION & STRUCTURE (0-2 points): Is it well-organized and clearly written?
   - 2: Well-organized, clear, logical flow
   - 1: Somewhat organized, could be clearer
   - 0: Poorly organized, unclear

4. COMPLETENESS (0-1 point): Does it cover all key points?
   - 1: Complete, covers all key elements
   - 0: Incomplete, missing key elements

QUESTION:
{question_text}

REFERENCE MATERIAL/ANSWER KEY:
{source_text}

STUDENT'S ANSWER:
{answer_text}

TASK:
Score the student answer based on the rubric. Compare against the reference material.

RESPOND WITH ONLY A JSON OBJECT (no other text):
{{
  "relevance": <0-3>,
  "knowledge": <0-4>,
  "presentation": <0-2>,
  "completeness": <0-1>,
  "feedback": "<Brief constructive feedback based on the scores>"
}}"""

    return prompt

def evaluate_with_gemini(
    question_text: str,
    source_text: str,
    answer_text: str,
    session_type: str
) -> Dict:
    """Evaluate answer using Google Gemini API"""
    try:
        model = genai.GenerativeModel('gemini-pro')
        prompt = build_evaluation_prompt(question_text, source_text, answer_text, session_type)
        
        response = model.generate_content(prompt)
        response_text = response.text.strip()
        
        # Parse JSON from response
        evaluation = parse_gemini_response(response_text)
        
        if not evaluation:
            return {"success": False, "error": "Could not parse Gemini response"}
        
        return {"success": True, "evaluation": evaluation}
    except Exception as e:
        logger.error(f"Gemini API error: {e}")
        return {"success": False, "error": str(e)}

def parse_gemini_response(response_text: str) -> Optional[Dict]:
    """Parse JSON from Gemini response"""
    try:
        # Find JSON in response
        json_match = re.search(r'\{.*\}', response_text, re.DOTALL)
        if json_match:
            json_str = json_match.group()
            evaluation = json.loads(json_str)
            
            # Validate and normalize scores
            required = ["relevance", "knowledge", "presentation", "completeness", "feedback"]
            if not all(field in evaluation for field in required):
                logger.warning(f"Missing fields in response")
                return None
            
            # Ensure scores are within valid ranges
            evaluation["relevance"] = min(max(float(evaluation["relevance"]), 0), 3)
            evaluation["knowledge"] = min(max(float(evaluation["knowledge"]), 0), 4)
            evaluation["presentation"] = min(max(float(evaluation["presentation"]), 0), 2)
            evaluation["completeness"] = min(max(float(evaluation["completeness"]), 0), 1)
            
            return evaluation
    except json.JSONDecodeError as e:
        logger.warning(f"JSON parse error: {e}")
    except Exception as e:
        logger.error(f"Parse error: {e}")
    
    return None

def calculate_marks(criteria_scores: Dict, session_type: str) -> Dict:
    """Calculate total marks based on criteria scores and session type"""
    
    # Total rubric score = 10 (3+4+2+1)
    total_rubric = (criteria_scores["relevance"] + criteria_scores["knowledge"] + 
                   criteria_scores["presentation"] + criteria_scores["completeness"])
    
    # Map to session marks
    if session_type == "1_mark":
        total_marks = 1
        marks_obtained = (total_rubric / 10.0) * total_marks
    elif session_type == "7_mark":
        total_marks = 7
        marks_obtained = (total_rubric / 10.0) * total_marks
    else:  # dynamic
        total_marks = 10
        marks_obtained = total_rubric
    
    percentage = (marks_obtained / total_marks * 100) if total_marks > 0 else 0
    
    return {
        "marks_obtained": round(marks_obtained, 2),
        "total_marks": total_marks,
        "percentage": round(percentage, 2)
    }

def calculate_grade(percentage: float) -> str:
    """Calculate grade based on percentage"""
    if percentage >= 90:
        return "A+"
    elif percentage >= 80:
        return "A"
    elif percentage >= 70:
        return "B"
    elif percentage >= 60:
        return "C"
    elif percentage >= 50:
        return "D"
    else:
        return "F"

# ==================== API ENDPOINTS ====================

@app.get("/")
async def root():
    """Health check"""
    return {
        "status": "running",
        "service": "AI Grading System",
        "version": "1.0.0",
        "gemini_configured": bool(GEMINI_API_KEY)
    }

@app.get("/api/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}

@app.post("/api/upload-materials")
async def upload_materials(
    session_id: str = Form(...),
    question_paper: UploadFile = File(...),
    source_materials: List[UploadFile] = File(...)
):
    """Upload and extract text from question paper and reference materials"""
    try:
        logger.info(f"Uploading materials for session: {session_id}")
        
        # Extract question paper text
        question_bytes = await question_paper.read()
        question_text = extract_text_from_file(question_paper, question_bytes)
        
        if not question_text:
            raise HTTPException(status_code=400, detail="Failed to extract text from question paper")
        
        # Extract source materials text
        source_texts = []
        for source_file in source_materials:
            source_bytes = await source_file.read()
            source_text = extract_text_from_file(source_file, source_bytes)
            if source_text:
                source_texts.append(source_text)
        
        if not source_texts:
            raise HTTPException(status_code=400, detail="Failed to extract text from source materials")
        
        # Combine all source materials
        combined_source = "\n\n---SOURCE---\n\n".join(source_texts)
        
        # Store in session storage
        session_storage[session_id] = SessionMaterials(
            session_id=session_id,
            question_paper_text=question_text,
            source_materials_text=combined_source
        )
        
        logger.info(f"Materials stored for session {session_id}")
        
        return {
            "status": "success",
            "session_id": session_id,
            "message": f"Question paper and {len(source_texts)} source material(s) uploaded and processed",
            "question_paper_chars": len(question_text),
            "source_materials_count": len(source_texts)
        }
    
    except Exception as e:
        logger.error(f"Upload error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/evaluate", response_model=EvaluationResponse)
async def evaluate_answer(
    session_id: str = Form(...),
    student_name: str = Form(...),
    roll_number: str = Form(...),
    answer_sheet: UploadFile = File(...),
    session_type: str = Form(...)
):
    """Evaluate student answer sheet"""
    try:
        logger.info(f"Evaluating answer for {student_name} in session {session_id}")
        
        # Get stored materials
        if session_id not in session_storage:
            raise HTTPException(status_code=404, detail="Session materials not found. Upload materials first.")
        
        materials = session_storage[session_id]
        
        # Extract answer text
        answer_bytes = await answer_sheet.read()
        answer_text = extract_text_from_file(answer_sheet, answer_bytes)
        
        if not answer_text:
            raise HTTPException(status_code=400, detail="Failed to extract text from answer sheet")
        
        # Evaluate with Gemini
        evaluation_result = evaluate_with_gemini(
            materials.question_paper_text,
            materials.source_materials_text,
            answer_text,
            session_type
        )
        
        if not evaluation_result["success"]:
            raise HTTPException(status_code=500, detail=f"Evaluation failed: {evaluation_result.get('error')}")
        
        criteria_scores = evaluation_result["evaluation"]
        
        # Calculate marks
        marks_calc = calculate_marks(criteria_scores, session_type)
        grade = calculate_grade(marks_calc["percentage"])
        
        response = EvaluationResponse(
            student_name=student_name,
            roll_number=roll_number,
            marks_obtained=marks_calc["marks_obtained"],
            total_marks=marks_calc["total_marks"],
            percentage=marks_calc["percentage"],
            feedback=criteria_scores["feedback"],
            criteria_scores={
                "relevance": criteria_scores["relevance"],
                "knowledge": criteria_scores["knowledge"],
                "presentation": criteria_scores["presentation"],
                "completeness": criteria_scores["completeness"]
            },
            grade=grade,
            timestamp=datetime.now().isoformat()
        )
        
        logger.info(f"Evaluation complete: {student_name} - {marks_calc['marks_obtained']}/{marks_calc['total_marks']}")
        return response
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Evaluation error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/export")
async def export_results(
    session_id: str = Form(...),
    evaluations: str = Form(...),
    export_format: str = Form(...)
):
    """Export evaluation results to file (Excel, PDF, or Word)"""
    try:
        logger.info(f"Exporting results for session {session_id} as {export_format}")
        
        evaluations_list = json.loads(evaluations)
        
        if export_format == "excel":
            file_path = export_to_excel(evaluations_list, session_id)
        elif export_format == "pdf":
            file_path = export_to_pdf(evaluations_list, session_id)
        elif export_format == "docx":
            file_path = export_to_docx(evaluations_list, session_id)
        else:
            raise HTTPException(status_code=400, detail="Unsupported export format")
        
        logger.info(f"Export complete: {file_path}")
        
        return FileResponse(path=file_path, media_type="application/octet-stream", filename=os.path.basename(file_path))
    
    except Exception as e:
        logger.error(f"Export error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

def export_to_excel(evaluations: List[Dict], session_id: str) -> str:
    """Export to Excel format"""
    from openpyxl import Workbook
    from openpyxl.styles import Font, PatternFill
    
    wb = Workbook()
    ws = wb.active
    ws.title = "Evaluations"
    
    # Headers
    headers = ["Roll No", "Student Name", "Marks", "Total", "%", "Grade", 
               "Relevance", "Knowledge", "Presentation", "Completeness", "Feedback"]
    ws.append(headers)
    
    # Style header
    for cell in ws[1]:
        cell.font = Font(bold=True, color="FFFFFF")
        cell.fill = PatternFill(start_color="366092", end_color="366092", fill_type="solid")
    
    # Add data
    for eval_item in evaluations:
        ws.append([
            eval_item.get("roll_number", ""),
            eval_item.get("student_name", ""),
            eval_item.get("marks_obtained", ""),
            eval_item.get("total_marks", ""),
            str(round(eval_item.get("percentage", 0), 1)) + "%",
            eval_item.get("grade", ""),
            eval_item.get("criteria_scores", {}).get("relevance", ""),
            eval_item.get("criteria_scores", {}).get("knowledge", ""),
            eval_item.get("criteria_scores", {}).get("presentation", ""),
            eval_item.get("criteria_scores", {}).get("completeness", ""),
            eval_item.get("feedback", "")
        ])
    
    # Save
    file_path = f"exports/evaluations_{session_id}.xlsx"
    os.makedirs("exports", exist_ok=True)
    wb.save(file_path)
    
    return file_path

def export_to_pdf(evaluations: List[Dict], session_id: str) -> str:
    """Export to PDF format"""
    from reportlab.lib.pagesizes import letter, landscape
    from reportlab.lib.styles import getSampleStyleSheet
    from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
    from reportlab.lib import colors
    
    file_path = f"exports/evaluations_{session_id}.pdf"
    os.makedirs("exports", exist_ok=True)
    
    doc = SimpleDocTemplate(file_path, pagesize=landscape(letter))
    elements = []
    
    # Title
    styles = getSampleStyleSheet()
    title = Paragraph(f"<b>Evaluation Results - Session {session_id}</b>", styles['Heading1'])
    elements.append(title)
    elements.append(Spacer(1, 0.2))
    
    # Table data
    table_data = [["Roll No", "Student", "Marks", "Total", "%", "Grade", "Rel", "Know", "Pres", "Comp"]]
    for eval_item in evaluations:
        table_data.append([
            eval_item.get("roll_number", ""),
            eval_item.get("student_name", ""),
            str(eval_item.get("marks_obtained", "")),
            str(eval_item.get("total_marks", "")),
            str(round(eval_item.get("percentage", 0), 1)) + "%",
            eval_item.get("grade", ""),
            str(eval_item.get("criteria_scores", {}).get("relevance", "")),
            str(eval_item.get("criteria_scores", {}).get("knowledge", "")),
            str(eval_item.get("criteria_scores", {}).get("presentation", "")),
            str(eval_item.get("criteria_scores", {}).get("completeness", ""))
        ])
    
    # Create table
    table = Table(table_data)
    table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 9),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('GRID', (0, 0), (-1, -1), 1, colors.black)
    ]))
    
    elements.append(table)
    doc.build(elements)
    
    return file_path

def export_to_docx(evaluations: List[Dict], session_id: str) -> str:
    """Export to Word format"""
    doc = Document()
    doc.add_heading(f'Evaluation Results - Session {session_id}', 0)
    
    # Add table
    table = doc.add_table(rows=1, cols=10)
    table.style = 'Light Grid Accent 1'
    
    # Headers
    hdr_cells = table.rows[0].cells
    headers = ["Roll No", "Student", "Marks", "Total", "%", "Grade", "Relevance", "Knowledge", "Presentation", "Completeness"]
    for i, header in enumerate(headers):
        hdr_cells[i].text = header
    
    # Data rows
    for eval_item in evaluations:
        row_cells = table.add_row().cells
        row_cells[0].text = eval_item.get("roll_number", "")
        row_cells[1].text = eval_item.get("student_name", "")
        row_cells[2].text = str(eval_item.get("marks_obtained", ""))
        row_cells[3].text = str(eval_item.get("total_marks", ""))
        row_cells[4].text = str(round(eval_item.get("percentage", 0), 1)) + "%"
        row_cells[5].text = eval_item.get("grade", "")
        row_cells[6].text = str(eval_item.get("criteria_scores", {}).get("relevance", ""))
        row_cells[7].text = str(eval_item.get("criteria_scores", {}).get("knowledge", ""))
        row_cells[8].text = str(eval_item.get("criteria_scores", {}).get("presentation", ""))
        row_cells[9].text = str(eval_item.get("criteria_scores", {}).get("completeness", ""))
    
    # Save
    file_path = f"exports/evaluations_{session_id}.docx"
    os.makedirs("exports", exist_ok=True)
    doc.save(file_path)
    
    return file_path

if __name__ == "__main__":
    import uvicorn
    logger.info("Starting AI Grading System Backend")
    logger.info(f"Gemini API configured: {bool(GEMINI_API_KEY)}")
    uvicorn.run(app, host="0.0.0.0", port=8000)
