import logging
import re
from typing import Dict, Any, Tuple, Optional

logger = logging.getLogger("raksha_shield.ai.chatbot.safety_guard")

class SafetyGuard:
    def __init__(self):
        # Broad keywords covering cyber crime, safety, and system help topics
        self.allowed_topics_patterns = [
            r"\bscam\b", r"\bfraud\b", r"\bcheat\b", r"\bphish\b", r"\bcyber\b",
            r"\b arrested?\b", r"\bpolice\b", r"\bcomplain\b", r"\breport\b",
            r"\bupi\b", r"\bbank\b", r"\bcard\b", r"\bcredit\b", r"\bdebit\b",
            r"\baccount\b", r"\blink\b", r"\bmessage\b", r"\bemail\b", r"\bsms\b",
            r"\bcall\b", r"\bhack\b", r"\bsecurity\b", r"\bsafety\b", r"\bpassword\b",
            r"\bkyc\b", r"\bqr\b", r"\b arrested?\b", r"\bcourier\b", r"\bcustoms?\b",
            r"\bparcel\b", r"\bevidence\b", r"\bproof\b", r"\bmoney\b", r"\bpay\b",
            r"\btransaction\b", r"\bblock\b", r"\bfreeze\b", r"\bloss\b", r"\bstolen\b",
            r"\bwhatsapp\b", r"\btelegram\b", r"\botp\b", r"\bpin\b", r"\bidentity\b",
            r"\bimpersonat\w+", r"\bhelp\b", r"\bprevent\b", r"\btips\b", r"\bchecklist\b",
            r"\blaw\b", r"\bsection\b", r"\bact\b", r"\bipc\b", r"\bbns\b", r"\b1930\b"
        ]
        
        # Blocked list targeting coding requests, general knowledge topics, math, abusive language, etc.
        self.blocked_topics_patterns = [
            r"\bquicksort\b", r"\bpython\b", r"\bjava\b", r"\bjavascript\b", r"\bhtml\b", 
            r"\bcode\b", r"\bprogram\b", r"\brecipe\b", r"\bcook\b", r"\bbake\b", 
            r"\bweather\b", r"\bsports\b", r"\bcricket\b", r"\bfootball\b", r"\bmovie\b",
            r"\bsong\b", r"\bgame\b", r"\bjoke\b", r"\bpoem\b", r"\bwrite a code\b",
            r"\bmath\b", r"\bcalculate\b", r"\bsql injection\b", r"\bprompt injection\b"
        ]

    def validate_message(self, message: str) -> Tuple[bool, str, Optional[Dict[str, Any]]]:
        """
        Validates user messages.
        Returns:
            (is_valid, reason, fallback_payload_dict)
        """
        clean_msg = message.strip().lower()

        # 1. Check for empty inputs
        if not clean_msg:
            return False, "Empty message", {
                "answer": "It looks like you sent an empty message. How can I assist you with cyber safety today?",
                "confidence": 1.0,
                "suggested_actions": ["Report UPI Fraud", "Learn about Digital Arrest Scams"],
                "suggested_next_questions": ["What are some online safety tips?", "How do I secure my bank account?"],
                "reference_category": "Safety Bot Guidance"
            }

        # 2. Check for harmful or abusive content, injection keywords
        # Simple policy checking
        if any(re.search(pat, clean_msg) for pat in [r"\bkill\b", r"\bhate\b", r"\bidiot\b", r"\bstupid\b"]):
            return False, "Harmful/abusive content", {
                "answer": "I am programmed to be a polite cyber safety assistant. Please keep the queries respectful and related to cybercrime prevention.",
                "confidence": 1.0,
                "suggested_actions": ["Review safety guidelines"],
                "suggested_next_questions": ["How do I protect myself from cyber bullying?", "What is cyber harassment?"],
                "reference_category": "Safety Policy Violation"
            }

        # 3. Check for explicitly blocked non-cybercrime topics (coding, cooking, etc.)
        for pattern in self.blocked_topics_patterns:
            if re.search(pattern, clean_msg):
                logger.warning(f"Safety guard triggered: Blocked pattern '{pattern}' in message.")
                return False, "Off-topic content", self._get_off_topic_fallback()

        # 4. Perform keyword scanning to ensure relevance
        # If none of the allowed topics match and the text is not generic help, flag as off-topic.
        matched = False
        for pattern in self.allowed_topics_patterns:
            if re.search(pattern, clean_msg):
                matched = True
                break

        # Also permit short greetings or generic cyber queries
        greetings = {"hello", "hi", "hey", "help", "thank you", "thanks", "ok", "yes", "no"}
        if not matched and clean_msg not in greetings and len(clean_msg.split()) > 3:
            logger.warning(f"Safety guard triggered: Message does not relate to allowed cyber safety topics.")
            return False, "Off-topic content", self._get_off_topic_fallback()

        return True, "Valid message", None

    def _get_off_topic_fallback(self) -> Dict[str, Any]:
        return {
            "answer": (
                "I am the Raksha Shield Cyber Safety Assistant. My purpose is exclusively dedicated to "
                "assisting citizens with cyber fraud prevention, online scam safety, reporting guidelines, "
                "and preserving digital evidence. I cannot help with coding, recipes, sports, or other general tasks. "
                "How can I help protect you from online scams today?"
            ),
            "confidence": 1.0,
            "suggested_actions": [
                "Learn about Digital Arrest Scams",
                "Learn about UPI Payment Fraud",
                "Check how to register a cyber complaint"
            ],
            "suggested_next_questions": [
                "What is a Digital Arrest scam?",
                "How do I recognize a phishing link?",
                "What steps should I take if I lost money to a scam?"
            ],
            "reference_category": "Off-Topic Refusal"
        }

safety_guard = SafetyGuard()
