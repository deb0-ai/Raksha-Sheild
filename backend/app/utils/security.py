import re
import bcrypt

# Monkeypatch bcrypt to resolve passlib 1.7.4 bug with bcrypt 5.0.0+ on modern environments
original_hashpw = bcrypt.hashpw
def patched_hashpw(password, salt):
    if isinstance(password, str):
        password_bytes = password.encode('utf-8')
    else:
        password_bytes = password
    
    # Truncate to 72 bytes to avoid ValueError from bcrypt 5.0.0+
    if len(password_bytes) > 72:
        password_bytes = password_bytes[:72]
    return original_hashpw(password_bytes, salt)

bcrypt.hashpw = patched_hashpw

from passlib.context import CryptContext
from app.utils.exceptions import APIException
from fastapi import HTTPException, status

# CryptContext for secure bcrypt hashing with passlib
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(password: str) -> str:
    """
    Hashes a plain text password using bcrypt via passlib.
    """
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Verifies a plain text password against a hashed password.
    """
    return pwd_context.verify(plain_password, hashed_password)

def validate_password_strength(password: str) -> None:
    """
    Validates password strength:
    - Min 8 characters
    - At least 1 letter
    - At least 1 number
    Raises APIException/HTTPException on validation failure.
    """
    if len(password) < 8:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Password must be at least 8 characters long"
        )
    if not re.search(r"[a-zA-Z]", password):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Password must contain at least one letter"
        )
    if not re.search(r"\d", password):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Password must contain at least one number"
        )
