import os
from datetime import datetime

def format_datetime(dt: datetime) -> str:
    """
    Format standard datetime objects to user readable logs.
    """
    return dt.strftime("%Y-%m-%d %H:%M:%S")

def sanitize_phone_number(phone: str) -> str:
    """
    Strips whitespaces, symbols, and extracts normalized digits.
    """
    # Keep only digits and plus sign
    return "".join(c for c in phone if c.isdigit() or c == "+")

def ensure_directory_exists(path: str):
    """
    Helper to check if a directory exists and create it otherwise.
    """
    if not os.path.exists(path):
        os.makedirs(path, exist_ok=True)
