from PIL import Image
import paddleocr
from pathlib import Path
import logging
import PyPDF2
from pdf2image import convert_from_path

logger = logging.getLogger(__name__)

class AnswerExtractor:
    def __init__(self):
        self.ocr = paddleocr.PaddleOCR(use_angle_cls=True, lang='en')
    
    def extract_from_image(self, file_path: str) -> str:
        """Extract text from handwritten answer sheet image"""
        try:
            image = Image.open(file_path)
            # Optimize image for OCR
            image = image.convert('RGB')
            
            result = self.ocr.ocr(image, cls=True)
            
            if not result or not result[0]:
                logger.warning(f"No text detected in image: {file_path}")
                return ""
            
            # Extract text with line breaks
            lines = []
            for line in result[0]:
                text = line[1][0]
                confidence = line[1][1]
                if confidence > 0.3:  # Only include reasonably confident detections
                    lines.append(text)
            
            return "\n".join(lines)
        except Exception as e:
            logger.error(f"Error extracting from image: {e}")
            raise
    
    def extract_from_pdf(self, file_path: str) -> str:
        """Extract text from PDF answer sheet"""
        try:
            # First try native PDF text extraction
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
            
            # Fallback to OCR for scanned PDFs
            logger.info("PDF has no extractable text, using OCR on images")
            images = convert_from_path(file_path)
            all_text = []
            
            for image in images:
                result = self.ocr.ocr(image, cls=True)
                if result and result[0]:
                    page_text = "\n".join([line[1][0] for line in result[0]])
                    all_text.append(page_text)
            
            return "\n---PAGE---\n".join(all_text)
        except Exception as e:
            logger.error(f"Error extracting from PDF: {e}")
            raise
    
    def extract(self, file_path: str) -> str:
        """Auto-detect file type and extract answer text"""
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
