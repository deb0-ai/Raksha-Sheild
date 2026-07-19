import re
from typing import Dict, List, Any

class EntityExtractor:
    def __init__(self):
        # Basic patterns to pull indicators from text files or chat scripts
        self.phone_pattern = re.compile(r'\+?\d{10,12}')
        self.email_pattern = re.compile(r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}')
        self.url_pattern = re.compile(r'https?://[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}[/\w .-]*')
        self.upi_pattern = re.compile(r'[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}')

    def extract_entities(self, text: str) -> Dict[str, List[str]]:
        """
        Scans input description to extract phone, email, websites, and UPI handles.
        """
        return {
            "phone_numbers": list(set(self.phone_pattern.findall(text))),
            "emails": list(set(self.email_pattern.findall(text))),
            "websites": list(set(self.url_pattern.findall(text))),
            "upi_handles": list(set(self.upi_pattern.findall(text)))
        }

entity_extractor = EntityExtractor()
