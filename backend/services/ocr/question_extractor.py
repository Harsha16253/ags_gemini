import PyPDF2
from PIL import Image
import paddleocr
from pathlib import Path
import logging

logger = logging.getLogger(__name__)

class QuestionExtractor:
    def __init__(self):
        self.ocr = paddleocr.PaddleOCR(use_angle_cls=True, lang='en')
    
    def extract_from_pdf(self, file_path: str) -> str:
        """Extract text from PDF question paper"""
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
            
            # If PDF has no extractable text, use OCR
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
        """Extract text from image file (JPG, PNG, etc.)"""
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
    
    def extract(self, file_path: str) -> str:
        """Auto-detect file type and extract question text"""
        file_path = Path(file_path)
        suffix = file_path.suffix.lower()
        
        try:
            if suffix == '.pdf':
                return self.extract_from_pdf(str(file_path))
            elif suffix in ['.jpg', '.jpeg', '.png', '.bmp', '.gif']:
                return self.extract_from_image(str(file_path))
            else:
                raise ValueError(f"Unsupported file type: {suffix}")
        except Exception as e:
            logger.error(f"Failed to extract from {file_path}: {e}")
            raise
