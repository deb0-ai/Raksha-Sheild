import re
import json
import logging
from typing import Dict, Any

logger = logging.getLogger("raksha_shield.ai.parser")

class ResponseParser:
    @staticmethod
    def parse_json_response(raw_text: str) -> Dict[str, Any]:
        """
        Parses raw LLM text output into a python dictionary.
        Extracts JSON strings inside markdown blocks.
        """
        if not raw_text:
            raise ValueError("Empty response received from LLM")

        cleaned = raw_text.strip()
        
        # 1. Regex to check if text contains markdown fenced codeblocks
        json_match = re.search(r"```(?:json)?\s*(.*?)\s*```", cleaned, re.DOTALL)
        if json_match:
            cleaned = json_match.group(1).strip()
            
        # 2. Fallback: find the first '{' and last '}'
        if not (cleaned.startswith("{") and cleaned.endswith("}")):
            first_brace = cleaned.find("{")
            last_brace = cleaned.rfind("}")
            if first_brace != -1 and last_brace != -1:
                cleaned = cleaned[first_brace:last_brace + 1]

        try:
            return json.loads(cleaned)
        except json.JSONDecodeError as e:
            logger.error(f"Failed to parse JSON string: {cleaned}. Error: {str(e)}")
            raise ValueError(f"Invalid JSON response returned from AI model: {str(e)}")
