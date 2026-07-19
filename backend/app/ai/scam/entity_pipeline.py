import re
from typing import Dict, List, Any

class EntityPipeline:
    def __init__(self):
        # Setup pre-compiled regular expressions
        self.phone_regex = re.compile(r'\b(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b|\b\d{10}\b')
        self.email_regex = re.compile(r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}')
        self.upi_regex = re.compile(r'\b[\w.\-_]{2,256}@[a-zA-Z]{2,64}\b')
        self.bank_account_regex = re.compile(r'\b\d{9,18}\b') # Standard Indian bank account lengths
        self.ifsc_regex = re.compile(r'\b[A-Z]{4}0[A-Z0-9]{6}\b', re.IGNORECASE)
        self.url_regex = re.compile(r'https?://(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(?:/[^\s]*)?')
        self.ip_regex = re.compile(r'\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b')
        self.money_regex = re.compile(r'(?:Rs\.?|INR|rupees|₹)\s?([0-9,]+(?:\.\d{2})?)|\b([0-9,]+)\s?(?:rupees|₹|inr)\b', re.IGNORECASE)
        self.date_regex = re.compile(r'\b(?:\d{1,2}[-/]\d{1,2}[-/]\d{2,4})|(?:\d{4}[-/]\d{1,2}[-/]\d{1,2})\b')

        # Dictionaries for matching semantic entities
        self.govt_agencies = [
            "cbi", "police", "ncrp", "enforcement directorate", "ed", "rbi", "income tax", "tax department",
            "trai", "telecom regulatory", "mha", "ministry of home affairs", "cid", "court", "supreme court"
        ]
        self.organizations = [
            "fedex", "dhl", "blue dart", "india post", "courier", "sbi", "hdfc", "icici", "axis bank",
            "whatsapp", "telegram", "crypto exchange", "binance", "wazirx", "netflix", "amazon", "tata"
        ]
        self.cities = [
            "delhi", "mumbai", "kolkata", "chennai", "bengaluru", "bangalore", "hyderabad", "pune", 
            "ahmedabad", "jamtara", "noida", "gurugram", "gurgaon"
        ]
        self.states = [
            "maharashtra", "delhi", "karnataka", "tamil nadu", "west bengal", "telangana", "haryana",
            "uttar pradesh", "gujarat", "bihar", "rajasthan", "punjab", "jharkhand"
        ]

    def extract_entities(self, text: str) -> Dict[str, List[str]]:
        """
        Runs regexes and dictionary lookups to extract entities from scam scripts.
        """
        text_lower = text.lower()
        
        # Regex extraction
        phones = self.phone_regex.findall(text)
        emails = self.email_regex.findall(text)
        upis = self.upi_regex.findall(text)
        ifsccodes = [code.upper() for code in self.ifsc_regex.findall(text)]
        urls = self.url_regex.findall(text)
        ips = self.ip_regex.findall(text)
        dates = self.date_regex.findall(text)

        # Handle money group matches
        money_matches = []
        for m in self.money_regex.findall(text):
            val = m[0] or m[1]
            if val:
                money_matches.append(val.strip())

        # Disambiguate bank accounts from phone numbers or money values
        potential_accounts = self.bank_account_regex.findall(text)
        bank_accounts = [acc for acc in potential_accounts if acc not in phones and acc not in money_matches]

        # Dictionary keyword lookups
        gov_agencies_matched = [g for g in self.govt_agencies if g in text_lower]
        orgs_matched = [o for o in self.organizations if o in text_lower]
        cities_matched = [c.capitalize() for c in self.cities if c in text_lower]
        states_matched = [s.capitalize() for s in self.states if s in text_lower]

        return {
            "phone_numbers": list(set(phones)),
            "emails": list(set(emails)),
            "upi_ids": list(set(upis)),
            "bank_accounts": list(set(bank_accounts)),
            "ifsc_codes": list(set(ifsccodes)),
            "urls": list(set(urls)),
            "ip_addresses": list(set(ips)),
            "money_amounts": list(set(money_matches)),
            "dates": list(set(dates)),
            "government_agencies": list(set(gov_agencies_matched)),
            "organizations": list(set(orgs_matched)),
            "cities": list(set(cities_matched)),
            "states": list(set(states_matched))
        }

entity_pipeline = EntityPipeline()
