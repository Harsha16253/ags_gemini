import json
import re
import logging
from typing import Dict, Any, Optional

logger = logging.getLogger(__name__)

class ResponseParser:
    """Parse and validate responses from AI models"""

    def parse_model_response(self, response_text: str, model_name: str = "") -> Dict[str, Any]:
        """
        Parse model response and extract structured data
        """
        try:
            # Try to extract JSON from response
            json_str = self._extract_json(response_text)

            if not json_str:
                logger.warning(f"No JSON found in response from {model_name}")
                return self._fallback_parse(response_text)

            # Parse JSON
            data = json.loads(json_str)

            # Validate and normalize structure
            return self._normalize_evaluation(data, model_name)

        except json.JSONDecodeError as e:
            logger.warning(f"JSON decode error from {model_name}: {e}")
            return self._fallback_parse(response_text)
        except Exception as e:
            logger.error(f"Error parsing response from {model_name}: {e}")
            return self._get_fallback_evaluation()

    def _extract_json(self, text: str) -> Optional[str]:
        """Extract JSON object from text"""
        try:
            # Look for JSON object pattern
            match = re.search(r'\{[\s\S]*\}', text)
            if match:
                return match.group(0)
            return None
        except Exception as e:
            logger.warning(f"Error extracting JSON: {e}")
            return None

    def _normalize_evaluation(self, data: Dict, model_name: str = "") -> Dict[str, Any]:
        """Normalize evaluation data to standard format"""
        try:
            normalized = {
                "model": model_name,
                "question_wise_scores": [],
                "total_marks": data.get("total_marks", 10),
                "overall_feedback": data.get("overall_feedback", "Evaluated")
            }

            # Extract and normalize question scores
            scores = data.get("question_wise_scores", [])

            if isinstance(scores, list):
                for score in scores:
                    normalized["question_wise_scores"].append({
                        "question_number": self._safe_int(score.get("question_number"), 1),
                        "marks_obtained": self._safe_float(score.get("marks_obtained"), 0),
                        "marks_total": self._safe_float(score.get("marks_total"), 10),
                        "feedback": str(score.get("feedback", ""))
                    })

            return normalized

        except Exception as e:
            logger.error(f"Error normalizing evaluation: {e}")
            return self._get_fallback_evaluation()

    def _fallback_parse(self, text: str) -> Dict[str, Any]:
        """Fallback parsing when JSON extraction fails"""
        try:
            # Try to extract numerical values from text
            marks_pattern = r'mark(?:s)?:?\s*(\d+)'
            marks_matches = re.findall(marks_pattern, text, re.IGNORECASE)

            marks_obtained = float(marks_matches[0]) if marks_matches else 0
            marks_obtained = min(marks_obtained, 10)  # Cap at 10

            feedback = text[:200] if len(text) > 200 else text

            return {
                "question_wise_scores": [
                    {
                        "question_number": 1,
                        "marks_obtained": marks_obtained,
                        "marks_total": 10,
                        "feedback": feedback
                    }
                ],
                "total_marks": 10,
                "overall_feedback": "Parsed from text response"
            }

        except Exception as e:
            logger.error(f"Fallback parsing failed: {e}")
            return self._get_fallback_evaluation()

    def _get_fallback_evaluation(self) -> Dict[str, Any]:
        """Return default fallback evaluation"""
        return {
            "question_wise_scores": [
                {
                    "question_number": 1,
                    "marks_obtained": 0,
                    "marks_total": 10,
                    "feedback": "Unable to parse evaluation"
                }
            ],
            "total_marks": 10,
            "overall_feedback": "Evaluation parsing failed"
        }

    @staticmethod
    def _safe_int(value, default: int = 0) -> int:
        """Safely convert value to int"""
        try:
            return int(float(value)) if value is not None else default
        except (ValueError, TypeError):
            return default

    @staticmethod
    def _safe_float(value, default: float = 0.0) -> float:
        """Safely convert value to float"""
        try:
            return float(value) if value is not None else default
        except (ValueError, TypeError):
            return default

    def validate_evaluation(self, evaluation: Dict) -> bool:
        """Validate evaluation data structure"""
        try:
            required_keys = {"question_wise_scores", "total_marks"}
            if not all(key in evaluation for key in required_keys):
                return False

            if not isinstance(evaluation.get("question_wise_scores"), list):
                return False

            for score in evaluation["question_wise_scores"]:
                required_score_keys = {"question_number", "marks_obtained", "marks_total"}
                if not all(key in score for key in required_score_keys):
                    return False

            return True

        except Exception as e:
            logger.error(f"Validation error: {e}")
            return False
