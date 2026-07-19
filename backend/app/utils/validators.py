import re

UPI_REGEX = re.compile(r'^[\w.\-_]{2,256}@[a-zA-Z]{2,64}$')
PHONE_REGEX = re.compile(r'^\+?[1-9]\d{1,14}$') # E.164 phone specification
URL_REGEX = re.compile(
    r'^https?://' # http:// or https://
    r'(?:(?:[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?\.)+(?:[A-Z]{2,6}\.?|[A-Z0-9-]{2,}\.?)|' # domain...
    r'localhost|' # localhost...
    r'\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})' # ...or ip
    r'(?::\d+)?' # optional port
    r'(?:/?|[/?]\S+)$', re.IGNORECASE
)

def is_valid_upi(value: str) -> bool:
    return bool(UPI_REGEX.match(value))

def is_valid_phone(value: str) -> bool:
    return bool(PHONE_REGEX.match(value))

def is_valid_url(value: str) -> bool:
    return bool(URL_REGEX.match(value))
