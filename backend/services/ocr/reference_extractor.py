import PyPDF2
from PIL import Image
import paddleocr
from pathlib import Path
import logging
from docx import Document

logger = logging.getLogger(__name__)

class ReferenceExtractor:
    def __init__(self):
        self.ocr = paddleocr.PaddleOCR(use_angle_cls=True, lang='en')
    
    def extract_from_pdf(self, file_path: str) -> str:
        """Extract text from PDF reference material"""
        try:
            text = []
            with open(file_path, 'rb') as file:
                reader = PyPDF2.PdfReader(file)
                for page_num in range(len(reader.pages)):
                    page = reader.pages[page_num]
                    page_text = page.extract_text()
                    if page_text.strip():
                        text.append(page_text)
            
            if text:
                return "\n".join(text)
            
            # Fallback to OCR
            logger.info("PDF has no extractable text, using OCR fallback")
            return self._extract_from_pdf_images(file_path)
        except Exception as e:
            logger.error(f"Error extracting from PDF: {e}")
            raise
    
    def _extract_from_pdf_images(self, file_path: str) -> str:
        """Convert PDF to images and extract text using OCR"""
        try:
            from pdf2image import convert_from_path
            images = convert_from_path(file_path)
            all_text = []
            
            for image in images:
                result = self.ocr.ocr(image, cls=True)
                page_text = "\n".join([line[1][0] for line in result[0]]) if result else ""
                all_text.append(page_text)
            
            return "\n---PAGE---\n".join(all_text)
        except Exception as e:
            logger.error(f"Error in PDF OCR fallback: {e}")
            raise
    
    def extract_from_image(self, file_path: str) -> str:
        """Extract text from image file"""
        try:
            image = Image.open(file_path)
            result = self.ocr.ocr(image, cls=True)
            
            if not result or not result[0]:
                return ""
            
            text = "\n".join([line[1][0] for line in result[0]])
            return text
        except Exception as e:
            logger.error(f"Error extracting from image: {e}")
            raise
    
    def extract_from_docx(self, file_path: str) -> str:
        """Extract text from Word document"""
        try:
            doc = Document(file_path)
            text = "\n".join([para.text for para in doc.paragraphs])
            return text
        except Exception as e:
            logger.error(f"Error extracting from DOCX: {e}")
            raise
    
    def extract_from_text(self, file_path: str) -> str:
        """Extract text from TXT file"""
        try:
            with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
                return f.read()
        except Exception as e:
            logger.error(f"Error extracting from TXT: {e}")
            raise
    
    def extract(self, file_path: str) -> str:
        """Auto-detect file type and extract reference text"""
        file_path = Path(file_path)
        suffix = file_path.suffix.lower()
        
        try:
            if suffix == '.pdf':
                return self.extract_from_pdf(str(file_path))
            elif suffix in ['.jpg', '.jpeg', '.png', '.bmp', '.gif']:
                return self.extract_from_image(str(file_path))
            elif suffix == '.docx':
                return self.extract_from_docx(str(file_path))
            elif suffix == '.txt':
                return self.extract_from_text(str(file_path))
            else:
                raise ValueError(f"Unsupported file type: {suffix}")
        except Exception as e:
            logger.error(f"Failed to extract from {file_path}: {e}")
            raise
