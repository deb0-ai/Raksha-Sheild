"""
otp_store.py — Raksha Shield
In-memory OTP store for email verification and password reset flows.
OTPs expire after 10 minutes. Uses secrets module for secure generation.
"""
import secrets
import time
import logging
from typing import Optional

logger = logging.getLogger("raksha_shield.utils.otp_store")

# In-memory storage: { (email, purpose) -> (otp, expires_at) }
_store: dict[tuple[str, str], tuple[str, float]] = {}

OTP_EXPIRY_SECONDS = 600  # 10 minutes


def generate_otp(email: str, purpose: str) -> str:
    """Generate a 6-digit OTP, store it, and return it."""
    otp = str(secrets.randbelow(900000) + 100000)  # always 6 digits
    expires_at = time.time() + OTP_EXPIRY_SECONDS
    _store[(email.lower(), purpose)] = (otp, expires_at)
    logger.info(
        f"[OTP] Generated for {email} (purpose={purpose}): {otp} "
        f"(expires in {OTP_EXPIRY_SECONDS}s)"
    )
    # Also print to stdout so it shows in the terminal during dev
    print(f"\n🔑 OTP for {email} [{purpose}]: {otp}  (valid 10 min)\n", flush=True)
    return otp


def verify_otp(email: str, purpose: str, otp: str) -> bool:
    """
    Return True if the OTP matches and has not expired.
    Consumes the OTP on success (one-time use).
    """
    key = (email.lower(), purpose)
    entry = _store.get(key)
    if not entry:
        return False
    stored_otp, expires_at = entry
    if time.time() > expires_at:
        _store.pop(key, None)
        return False
    if stored_otp != otp:
        return False
    # Consume on success
    _store.pop(key, None)
    return True


def generate_reset_token(email: str) -> str:
    """Generate a secure reset token (not an OTP) for password reset after OTP verification."""
    token = secrets.token_urlsafe(32)
    # Reuse store with purpose "reset_token"
    expires_at = time.time() + OTP_EXPIRY_SECONDS
    _store[(email.lower(), "reset_token")] = (token, expires_at)
    return token


def verify_reset_token(email: str, token: str) -> bool:
    """Verify and consume the password reset token."""
    key = (email.lower(), "reset_token")
    entry = _store.get(key)
    if not entry:
        return False
    stored_token, expires_at = entry
    if time.time() > expires_at:
        _store.pop(key, None)
        return False
    if stored_token != token:
        return False
    _store.pop(key, None)
    return True
