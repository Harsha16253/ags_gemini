import logging

logger = logging.getLogger(__name__)

class PromptBuilder:
    """Build strict rubric-based evaluation prompts"""
    
    RUBRIC_INSTRUCTIONS = """
STRICT RUBRIC-BASED EVALUATION:

You MUST score based on EXACTLY these 4 categories:

1. RELEVANCE (0-3 points):
   - 3: Answer directly addresses the question, highly relevant
   - 2: Answer mostly relevant with minor irrelevance
   - 1: Answer partially relevant, contains some off-topic content
   - 0: Answer irrelevant or doesn't address the question

2. KNOWLEDGE & ACCURACY (0-4 points):
   - 4: Accurate, demonstrates deep understanding with specific examples
   - 3: Mostly accurate, shows good understanding
   - 2: Partially accurate, some conceptual gaps
   - 1: Minimal accuracy, major gaps in understanding
   - 0: Completely inaccurate or no knowledge demonstrated

3. PRESENTATION & STRUCTURE (0-2 points):
   - 2: Well-organized, clear language, logical flow
   - 1: Somewhat organized, mostly clear but could be better structured
   - 0: Poorly organized, unclear or confusing presentation

4. COMPLETENESS (0-1 point):
   - 1: Answer is complete, covers all key points
   - 0: Answer is incomplete or missing key elements

IMPORTANT:
- You MUST return ONLY valid JSON
- Do NOT explain or add commentary
- Use the EXACT format specified below
- All scores must be numeric (integers or floats)
- Provide honest feedback in the "feedback" field
"""

    def build_evaluation_prompt(
        self,
        question_text: str,
        reference_text: str,
        answer_text: str,
        session_type: str = "dynamic"
    ) -> str:
        """
        Build strict rubric-based evaluation prompt
        
        Args:
            question_text: Extracted question paper text
            reference_text: Extracted reference/answer key text
            answer_text: Extracted student answer text
            session_type: "1_mark", "7_mark", or "dynamic"
            
        Returns:
            Formatted prompt for Ollama models
        """
        
        prompt = f"""{self.RUBRIC_INSTRUCTIONS}

QUESTION PAPER:
{self._truncate(question_text, 1500)}

REFERENCE/ANSWER KEY/RUBRIC:
{self._truncate(reference_text, 1500)}

STUDENT'S ANSWER:
{self._truncate(answer_text, 1500)}

EVALUATION TASK:
Score the student's answer against the rubric above.

REQUIRED JSON RESPONSE (DO NOT MODIFY FORMAT):
{{
  "relevance": <0-3>,
  "knowledge": <0-4>,
  "presentation": <0-2>,
  "completeness": <0-1>,
  "total": <sum of all scores>,
  "feedback": "<Brief constructive feedback>"
}}

IMPORTANT: Return ONLY the JSON object. No extra text."""
        
        return prompt
    
    def _truncate(self, text: str, max_length: int) -> str:
        """Truncate text to max length"""
        if len(text) <= max_length:
            return text
        return text[:max_length] + f"\n... [truncated, {len(text) - max_length} chars omitted]"
