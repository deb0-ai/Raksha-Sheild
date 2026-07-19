from typing import Dict, Any, Tuple

class ScamClassifier:
    def __init__(self):
        # Keyword mappings for supported scam types
        self.scam_keywords = {
            "Digital Arrest": ["digital arrest", "police custody", "cbi raid", "customs arrest", "skype call", "stay online"],
            "UPI Fraud": ["upi transfer", "gpay limit", "phonepe pin", "upi transaction", "wrong transaction", "money sent"],
            "KYC Scam": ["kyc block", "kyc update", "netbanking block", "verify pan card", "verify aadhaar", "document block"],
            "Bank Impersonation": ["bank executive", "sbi branch manager", "hdfc security check", "credit card block", "dormant account"],
            "Courier Scam": ["fedex packet", "dhl customs", "drugs found", "illegal goods", "contraband parcel", "mumbai customs"],
            "Lottery Scam": ["kbc lottery", "lucky draw", "won cash prize", "car raffle", "claim award", "claim jackpot"],
            "Job Scam": ["part time job", "youtube like job", "earn daily", "work from home job", "telegram task", "deposit task fee"],
            "Investment Scam": ["double returns", "trading app profit", "insider stock tip", "deposit portfolio", "high returns weekly"],
            "Crypto Scam": ["bitcoin mining", "crypto wallet double", "trust wallet key", "binance arbitrage", "airdrop tokens"],
            "QR Code Scam": ["scan qr code", "qr code receive money", "qr scan refund", "scan barcode", "receive cashback qr"],
            "Fake Customer Care": ["google search care number", "toll free support", "remote desktop screen share", "anydesk support"],
            "Loan Scam": ["instant loan approval", "no document loan", "processing fee pre-approval", "microfinance cash", "debt relief fee"],
            "SIM Swap": ["sim swap block", "duplicate sim profile", "sim upgrade signal", "porting code trail", "telecom e-sim"],
            "Identity Theft": ["aadhaar hacked", "pan card fraud loan", "impersonate signature", "face mismatch credentials"],
            "Phishing": ["verify login details link", "security verification portal", "fake banking interface", "reset credentials site"],
            "Smishing": ["sms link claim", "sms lottery check", "sms package pending link", "verify numbers sms"],
            "Vishing": ["voice verification call", "automated robotic warning call", "bank calling verification", "customs calling"],
        }

    def classify_scam(self, text: str) -> Tuple[str, float, str]:
        """
        Classifies the scam type and category based on keyword density.
        Returns a tuple: (Scam Type, Confidence Score, Fraud Category).
        """
        text_lower = text.lower()
        max_score = 0
        best_scam = "Unknown Scam"
        
        # Calculate scores for each scam type
        for scam, keywords in self.scam_keywords.items():
            score = 0
            for kw in keywords:
                if kw in text_lower:
                    score += 2 # Exact match weight
                else:
                    # check parts of words for matching
                    words = kw.split()
                    matched_words = sum(1 for w in words if w in text_lower)
                    if len(words) > 1 and matched_words == len(words):
                        score += 1

            if score > max_score:
                max_score = score
                best_scam = scam

        # Calculate confidence
        if max_score == 0:
            confidence = 0.1
            best_scam = "Unknown Scam"
        else:
            confidence = min(0.95, 0.2 + (max_score * 0.15))

        # Determine general fraud category
        category = "Communication Fraud"
        if best_scam in ["UPI Fraud", "QR Code Scam", "Investment Scam", "Crypto Scam"]:
            category = "Financial Fraud"
        elif best_scam in ["KYC Scam", "Identity Theft", "Phishing"]:
            category = "Credential Theft"
        elif best_scam in ["Courier Scam", "Digital Arrest"]:
            category = "Impersonation Fraud"

        return best_scam, round(confidence, 2), category

scam_classifier = ScamClassifier()
