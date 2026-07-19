from datetime import datetime, timedelta, timezone
from typing import Optional, Set
from jose import jwt, JWTError
from app.core.config import settings
from app.schemas.auth import TokenPayload

# Thread-safe in-memory token blacklist structure
# In a distributed multi-node production deployment, this would use Redis
BLACKLISTED_TOKENS: Set[str] = set()

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """
    Encodes access token payload using HS256 algorithm.
    """
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    
    # Ensure expiration is an integer timestamp
    to_encode.update({
        "exp": int(expire.timestamp()),
        "type": "access"
    })
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt

def create_refresh_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """
    Encodes refresh token payload.
    """
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
        
    to_encode.update({
        "exp": int(expire.timestamp()),
        "type": "refresh"
    })
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt

def verify_token(token: str) -> Optional[TokenPayload]:
    """
    Verifies JWT token validity, checks claims, and verifies it's not blacklisted.
    """
    if token in BLACKLISTED_TOKENS:
        return None

    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        email: str = payload.get("sub")
        role: str = payload.get("role", "Citizen")
        exp: int = payload.get("exp")
        token_type: str = payload.get("type", "access")
        
        if email is None or exp is None:
            return None
            
        # Check expiration timestamp
        if datetime.now(timezone.utc).timestamp() > exp:
            return None

        return TokenPayload(sub=email, role=role, exp=exp, type=token_type)
    except JWTError:
        return None

def blacklist_token(token: str) -> None:
    """
    Invalidates a token by adding it to the blacklist.
    """
    BLACKLISTED_TOKENS.add(token)
