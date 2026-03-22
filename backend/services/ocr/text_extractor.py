import asyncio
from pathlib import Path
from typing import Optional
import logging

logger = logging.getLogger(__name__)

class TextExtractor:
    """Extract text from various file formats using multiple OCR methods"""

    def __init__(self):
        self.supported_formats = {'.pdf', '.png', '.jpg', '.jpeg', '.bmp', '.docx', '.txt'}
        
    async def extract_text(self, file_path: str) -> str:
        """
        Extract text from a file
        Supports: PDF, images (PNG, JPG, BMP), DOCX, TXT
        """
        try:
            path = Path(file_path)
            suffix = path.suffix.lower()

            if suffix == '.txt':
                return await self._extract_text_file(file_path)
            elif suffix == '.pdf':
                return await self._extract_from_pdf(file_path)
            elif suffix in {'.png', '.jpg', '.jpeg', '.bmp'}:
                return await self._extract_from_image(file_path)
            elif suffix == '.docx':
                return await self._extract_from_docx(file_path)
            else:
                logger.warning(f"Unsupported format: {suffix}")
                return ""
                
        except Exception as e:
            logger.error(f"Error extracting text from {file_path}: {e}")
            return ""

    async def _extract_text_file(self, file_path: str) -> str:
        """Extract text from .txt files"""
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                return f.read()
        except Exception as e:
            logger.error(f"Error reading text file: {e}")
            return ""

    async def _extract_from_pdf(self, file_path: str) -> str:
        """Extract text from PDF using PaddleOCR"""
        try:
            import fitz  # PyMuPDF as fallback
            from paddleocr import PaddleOCR
            
            text_content = []
            
            # Try PyMuPDF first (fast for PDFs with embedded text)
            try:
                doc = fitz.open(file_path)
                for page_num in range(len(doc)):
                    page = doc[page_num]
                    text = page.get_text()
                    if text.strip():
                        text_content.append(text)
            except Exception as e:
                logger.warning(f"PyMuPDF failed, falling back to OCR: {e}")
            
            # If no text extracted, use OCR
            if not text_content or len(''.join(text_content)) < 50:
                try:
                    ocr = PaddleOCR(use_angle_cls=True, lang='en')
                    from pdf2image import convert_from_path
                    
                    images = convert_from_path(file_path)
                    for image in images:
                        result = ocr.ocr(image, cls=True)
                        for line in result:
                            for word_info in line:
                                text_content.append(word_info[1][0])
                except Exception as e:
                    logger.warning(f"PaddleOCR failed: {e}")
            
            return ' '.join(text_content)
            
        except Exception as e:
            logger.error(f"Error extracting from PDF: {e}")
            return ""

    async def _extract_from_image(self, file_path: str) -> str:
        """Extract text from image using PaddleOCR"""
        try:
            from paddleocr import PaddleOCR
            
            ocr = PaddleOCR(use_angle_cls=True, lang='en')
            result = ocr.ocr(file_path, cls=True)
            
            text_content = []
            for line in result:
                for word_info in line:
                    text_content.append(word_info[1][0])
            
            return ' '.join(text_content)
            
        except Exception as e:
            logger.error(f"Error extracting from image: {e}")
            # Fallback: return file info
            return f"Image file: {Path(file_path).name}"

    async def _extract_from_docx(self, file_path: str) -> str:
        """Extract text from DOCX files"""
        try:
            from docx import Document
            
            doc = Document(file_path)
            text_content = []
            
            for para in doc.paragraphs:
                if para.text.strip():
                    text_content.append(para.text)
            
            for table in doc.tables:
                for row in table.rows:
                    for cell in row.cells:
                        if cell.text.strip():
                            text_content.append(cell.text)
            
            return '\n'.join(text_content)
            
        except Exception as e:
            logger.error(f"Error extracting from DOCX: {e}")
            return ""

    async def preprocess_text(self, text: str) -> str:
        """Clean and preprocess extracted text"""
        # Remove extra whitespace
        text = ' '.join(text.split())
        # Remove special characters but keep necessary punctuation
        text = text.replace('\n', ' ').replace('\r', '')
        return text.strip()
