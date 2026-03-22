import requests
import json
import logging
import time
from typing import Dict, List, Optional

logger = logging.getLogger(__name__)

class OllamaClient:
    """Synchronous client for Ollama local LLM service"""
    
    OLLAMA_URL = "http://localhost:11434"
    REQUIRED_MODELS = ["phi3:mini", "gemma:2b", "tinyllama"]
    
    def __init__(self):
        self.timeout = 120
        self._check_and_setup_models()
    
    def _check_ollama_running(self) -> bool:
        """Check if Ollama service is running"""
        try:
            response = requests.get(f"{self.OLLAMA_URL}/api/tags", timeout=5)
            return response.status_code == 200
        except Exception as e:
            logger.error(f"Ollama health check failed: {e}")
            return False
    
    def _get_available_models(self) -> List[str]:
        """Get list of available models from Ollama"""
        try:
            response = requests.get(f"{self.OLLAMA_URL}/api/tags", timeout=5)
            if response.status_code == 200:
                data = response.json()
                return [model.get("name") for model in data.get("models", [])]
            return []
        except Exception as e:
            logger.error(f"Error getting models: {e}")
            return []
    
    def _pull_model(self, model_name: str) -> bool:
        """Pull a model from Ollama registry"""
        try:
            logger.info(f"Pulling model: {model_name}...")
            response = requests.post(
                f"{self.OLLAMA_URL}/api/pull",
                json={"name": model_name},
                timeout=600  # 10 minutes for model download
            )
            if response.status_code == 200:
                logger.info(f"Successfully pulled: {model_name}")
                return True
            else:
                logger.error(f"Failed to pull {model_name}")
                return False
        except Exception as e:
            logger.error(f"Error pulling model {model_name}: {e}")
            return False
    
    def _check_and_setup_models(self):
        """Check Ollama is running and pull missing models"""
        if not self._check_ollama_running():
            logger.warning("⚠️  Ollama not running at http://localhost:11434")
            logger.warning("Please start Ollama: ollama serve")
            raise RuntimeError("Ollama service not available")
        
        logger.info("Checking for required models...")
        available_models = self._get_available_models()
        logger.info(f"Available models: {available_models}")
        
        for model in self.REQUIRED_MODELS:
            if not any(model in m for m in available_models):
                logger.info(f"Model {model} not found locally. Pulling...")
                if not self._pull_model(model):
                    logger.warning(f"Failed to pull {model}. It will be pulled on first use.")
    
    def generate(self, model: str, prompt: str, temperature: float = 0.3) -> Optional[str]:
        """
        Generate response from Ollama model
        
        Args:
            model: Model name (e.g., "phi3:mini")
            prompt: Input prompt
            temperature: Sampling temperature (lower = more deterministic)
            
        Returns:
            Response text or None if failed
        """
        try:
            logger.debug(f"Generating with {model}...")
            
            payload = {
                "model": model,
                "prompt": prompt,
                "stream": False,
                "temperature": temperature,
            }
            
            response = requests.post(
                f"{self.OLLAMA_URL}/api/generate",
                json=payload,
                timeout=self.timeout
            )
            
            if response.status_code == 200:
                result = response.json()
                return result.get("response", "")
            else:
                logger.error(f"Ollama error (status {response.status_code}): {response.text}")
                return None
        except requests.Timeout:
            logger.error(f"Timeout generating with {model} (timeout={self.timeout}s)")
            return None
        except Exception as e:
            logger.error(f"Error generating with {model}: {e}")
            return None
    
    def evaluate_with_rubric(self, model: str, prompt: str) -> Optional[Dict]:
        """
        Generate rubric-based evaluation from model
        Must return strict JSON with rubric scores
        
        Args:
            model: Model name
            prompt: Evaluation prompt with question, reference, and answer
            
        Returns:
            Parsed JSON response or None if failed
        """
        response_text = self.generate(model, prompt, temperature=0.2)
        
        if not response_text:
            return None
        
        return self._parse_json_response(response_text, model)
    
    def _parse_json_response(self, response_text: str, model: str) -> Optional[Dict]:
        """
        Parse JSON from model response with fallback handling
        
        Args:
            response_text: Raw response from model
            model: Model name (for logging)
            
        Returns:
            Parsed JSON dict or None
        """
        try:
            # Try to extract JSON from markdown code block
            if "```json" in response_text:
                json_str = response_text.split("```json")[1].split("```")[0].strip()
            elif "```" in response_text:
                json_str = response_text.split("```")[1].split("```")[0].strip()
            else:
                # Find JSON object directly
                start = response_text.find("{")
                if start == -1:
                    logger.warning(f"No JSON found in response from {model}")
                    return None
                end = response_text.rfind("}") + 1
                json_str = response_text[start:end]
            
            parsed = json.loads(json_str)
            
            # Validate required fields
            required = ["relevance", "knowledge", "presentation", "completeness", "total", "feedback"]
            missing = [f for f in required if f not in parsed]
            
            if missing:
                logger.warning(f"Missing fields in {model} response: {missing}")
                return None
            
            # Validate numeric fields are within rubric ranges
            if not (0 <= parsed["relevance"] <= 3):
                logger.warning(f"Invalid relevance score from {model}: {parsed['relevance']}")
            if not (0 <= parsed["knowledge"] <= 4):
                logger.warning(f"Invalid knowledge score from {model}: {parsed['knowledge']}")
            if not (0 <= parsed["presentation"] <= 2):
                logger.warning(f"Invalid presentation score from {model}: {parsed['presentation']}")
            if not (0 <= parsed["completeness"] <= 1):
                logger.warning(f"Invalid completeness score from {model}: {parsed['completeness']}")
            
            return parsed
        except json.JSONDecodeError as e:
            logger.warning(f"JSON parse error from {model}: {e}")
            logger.debug(f"Response text: {response_text[:300]}...")
            return None
        except Exception as e:
            logger.error(f"Error parsing response from {model}: {e}")
            return None
    
    def evaluate_sequentially(self, prompt: str) -> List[Dict]:
        """
        Run evaluation on all models sequentially
        
        Args:
            prompt: Evaluation prompt
            
        Returns:
            List of model responses with scores
        """
        results = []
        
        for model in self.REQUIRED_MODELS:
            logger.info(f"Evaluating with {model}...")
            evaluation = self.evaluate_with_rubric(model, prompt)
            
            if evaluation:
                results.append({
                    "model": model,
                    "scores": evaluation,
                    "success": True
                })
            else:
                logger.warning(f"Failed to get valid response from {model}")
                results.append({
                    "model": model,
                    "scores": None,
                    "success": False
                })
            
            time.sleep(1)  # Small delay between models
        
        return results
