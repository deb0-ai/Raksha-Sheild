from fastapi import Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.repositories.user_repository import UserRepository
from app.models.user import User
from app.utils.jwt import verify_token
from app.utils.exceptions import CredentialException, ForbiddenException
from typing import List

security = HTTPBearer()

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
) -> User:
    """
    Dependency checking the JWT authentication.
    Resolves the user from DB or raises credentials exceptions.
    """
    token = credentials.credentials
    payload = verify_token(token)
    if not payload:
        raise CredentialException()
    
    email = payload.sub
    user_repo = UserRepository(db)
    user = user_repo.get_by_email(email)
    
    if not user or not user.is_active:
        raise CredentialException()
        
    return user

class RoleChecker:
    """
    Role verification dependency validator.
    Usage: Depends(RoleChecker(["Admin", "Police"]))
    """
    def __init__(self, allowed_roles: List[str]):
        self.allowed_roles = allowed_roles

    def __call__(self, current_user: User = Depends(get_current_user)) -> User:
        if current_user.role not in self.allowed_roles:
            raise ForbiddenException(detail="You do not have permission to access this resource")
        return current_user
