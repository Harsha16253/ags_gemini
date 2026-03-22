import logging
from typing import Dict, List, Optional
from .ollama_client import OllamaClient
from utils.prompt_builder import PromptBuilder

logger = logging.getLogger(__name__)

class EvaluatorService:
    """Synchronous service for multi-model rubric-based evaluation"""
    
    def __init__(self):
        self.ollama = OllamaClient()
        self.prompt_builder = PromptBuilder()
        self.models = ["phi3:mini", "gemma:2b", "tinyllama"]
    
    def evaluate(
        self,
        question_text: str,
        reference_text: str,
        answer_text: str,
        session_type: str,
        student_name: str = "Unknown"
    ) -> Dict:
        """
        Evaluate student answer using multiple models with rubric scoring
        
        Args:
            question_text: Extracted question paper text
            reference_text: Combined extracted reference materials text
            answer_text: Extracted student answer text
            session_type: "1_mark", "7_mark", or "dynamic"
            student_name: Student name for logging
            
        Returns:
            Dict with model evaluations and aggregated results
        """
        try:
            logger.info(f"Starting evaluation for {student_name} (session: {session_type})")
            
            # Build structured evaluation prompt
            prompt = self.prompt_builder.build_evaluation_prompt(
                question_text,
                reference_text,
                answer_text,
                session_type
            )
            
            # Run evaluation with all models sequentially
            model_results = self.ollama.evaluate_sequentially(prompt)
            
            # Extract successful evaluations
            valid_evaluations = []
            for result in model_results:
                if result.get("success") and result.get("scores"):
                    valid_evaluations.append({
                        "model": result["model"],
                        "scores": result["scores"]
                    })
                    logger.info(f"✅ {result['model']}: Success")
                else:
                    logger.warning(f"❌ {result['model']}: Failed")
            
            # Return results for aggregation
            return {
                "student_name": student_name,
                "session_type": session_type,
                "model_evaluations": valid_evaluations,
                "total_models": len(self.models),
                "successful_models": len(valid_evaluations),
                "evaluation_complete": len(valid_evaluations) > 0
            }
        
        except Exception as e:
            logger.error(f"Evaluation error: {e}", exc_info=True)
            return {
                "student_name": student_name,
                "session_type": session_type,
                "model_evaluations": [],
                "error": str(e),
                "evaluation_complete": False
            }
