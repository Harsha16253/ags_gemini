import logging
import statistics
from typing import Dict, List, Optional

logger = logging.getLogger(__name__)

class Aggregator:
    """Aggregate rubric-based evaluation results from multiple models"""
    
    # Rubric weightages as per specification
    WEIGHTAGES = {
        "relevance": 0.3,
        "knowledge": 0.4,
        "presentation": 0.2,
        "completeness": 0.1
    }
    
    # Rubric maximum scores
    RUBRIC_MAXIMA = {
        "relevance": 3,
        "knowledge": 4,
        "presentation": 2,
        "completeness": 1
    }

    def aggregate_evaluation(self, model_evaluations: List[Dict], session_type: str) -> Dict:
        """
        Aggregate multi-model rubric evaluations
        
        Step 1: Parse JSON from all models
        Step 2: Remove outliers if significant deviation
        Step 3: Compute category-wise averages
        Step 4: Apply weightage
        Step 5: Combine feedback
        
        Args:
            model_evaluations: List of {model, scores} dicts from models
            session_type: "1_mark", "7_mark", or "dynamic"
            
        Returns:
            Final aggregated evaluation with scores and feedback
        """
        try:
            if not model_evaluations:
                logger.warning("No model evaluations to aggregate")
                return self._get_empty_evaluation()
            
            # Extract scores from all models
            all_scores = {}
            all_feedbacks = []
            
            for eval_item in model_evaluations:
                scores = eval_item.get("scores", {})
                if scores:
                    for category in ["relevance", "knowledge", "presentation", "completeness"]:
                        if category not in all_scores:
                            all_scores[category] = []
                        all_scores[category].append(scores.get(category, 0))
                    
                    feedback = scores.get("feedback", "")
                    if feedback:
                        all_feedbacks.append(f"{eval_item['model']}: {feedback}")
            
            # Step 2: Remove outliers for each category
            cleaned_scores = self._remove_outliers(all_scores)
            
            # Step 3: Compute averages for each category
            category_averages = {}
            for category in ["relevance", "knowledge", "presentation", "completeness"]:
                scores = cleaned_scores.get(category, [])
                if scores:
                    category_averages[category] = statistics.mean(scores)
                else:
                    category_averages[category] = 0
            
            # Step 4: Apply weightage and calculate final score
            final_score = sum(
                category_averages[cat] * self.WEIGHTAGES[cat]
                for cat in ["relevance", "knowledge", "presentation", "completeness"]
            )
            
            # Normalize to total marks based on session type
            total_marks = self._get_total_marks(session_type)
            normalized_score = (final_score / 10.0) * total_marks  # Rubric max is 10
            
            # Step 5: Combine feedback
            combined_feedback = self._combine_feedback(all_feedbacks)
            
            # Generate performance summary
            percentage = (normalized_score / total_marks * 100) if total_marks > 0 else 0
            
            return {
                "final_score": round(normalized_score, 2),
                "total_marks": total_marks,
                "percentage": round(percentage, 2),
                "feedback": combined_feedback,
                "criteria_scores": {
                    "relevance": round(category_averages["relevance"], 2),
                    "knowledge": round(category_averages["knowledge"], 2),
                    "presentation": round(category_averages["presentation"], 2),
                    "completeness": round(category_averages["completeness"], 2),
                },
                "model_scores": [
                    {"model": e["model"], "scores": e["scores"]}
                    for e in model_evaluations
                ],
                "grade": self._calculate_grade(percentage),
                "timestamp": self._get_timestamp()
            }
        
        except Exception as e:
            logger.error(f"Error aggregating evaluation: {e}", exc_info=True)
            return self._get_empty_evaluation(error=str(e))

    def _remove_outliers(self, all_scores: Dict[str, List]) -> Dict[str, List]:
        """Remove outliers from model scores using IQR method"""
        cleaned = {}
        
        for category, scores in all_scores.items():
            if len(scores) <= 2:
                cleaned[category] = scores
                continue
            
            try:
                q1 = statistics.quantiles(scores, n=4)[0]
                q3 = statistics.quantiles(scores, n=4)[2]
                iqr = q3 - q1
                
                lower_bound = q1 - 1.5 * iqr
                upper_bound = q3 + 1.5 * iqr
                
                filtered = [s for s in scores if lower_bound <= s <= upper_bound]
                cleaned[category] = filtered if filtered else scores
            except:
                cleaned[category] = scores
        
        return cleaned
    
    def _get_total_marks(self, session_type: str) -> int:
        """Get total marks for session type"""
        if session_type == "1_mark":
            return 1
        elif session_type == "7_mark":
            return 7
        else:  # dynamic
            return 10
    
    def _combine_feedback(self, feedbacks: List[str]) -> str:
        """Combine feedback from multiple models"""
        if not feedbacks:
            return "Evaluation completed"
        
        # Remove duplicates while preserving order
        seen = set()
        unique_feedbacks = []
        for fb in feedbacks:
            if fb not in seen:
                seen.add(fb)
                unique_feedbacks.append(fb)
        
        return " | ".join(unique_feedbacks[:3])  # Limit to 3 feedbacks
    
    def _calculate_grade(self, percentage: float) -> str:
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
    
    def _get_timestamp(self) -> str:
        """Get current timestamp"""
        from datetime import datetime
        return datetime.now().isoformat()
    
    def _get_empty_evaluation(self, error: str = None) -> Dict:
        """Return empty evaluation structure"""
        return {
            "final_score": 0,
            "total_marks": 10,
            "percentage": 0,
            "feedback": "Evaluation could not be completed",
            "criteria_scores": {
                "relevance": 0,
                "knowledge": 0,
                "presentation": 0,
                "completeness": 0,
            },
            "model_scores": [],
            "grade": "F",
            "error": error,
            "timestamp": self._get_timestamp()
        }
