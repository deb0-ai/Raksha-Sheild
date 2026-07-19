from sqlalchemy.orm import Session
from app.repositories.user_repository import UserRepository
from app.schemas.auth import (
    UserRegister, 
    UserLogin, 
    TokenResponse, 
    UserUpdateProfile, 
    UserChangePassword
)
from app.models.user import User
from app.utils.security import verify_password, hash_password
from app.utils.jwt import create_access_token, create_refresh_token, verify_token, blacklist_token
from app.utils.exceptions import CredentialException, UserAlreadyExistsException, APIException
import logging

logger = logging.getLogger("raksha_shield.services.auth_service")

class AuthService:
    def __init__(self, db: Session):
        self.db = db
        self.user_repo = UserRepository(db)

    def register_user(self, user_in: UserRegister) -> User:
        """
        Creates a new user account inside PostgreSQL.
        Checks for email and phone number uniqueness.
        """
        # Validate unique email
        existing_email = self.user_repo.get_by_email(user_in.email)
        if existing_email:
            raise UserAlreadyExistsException(detail="A user with this email is already registered")

        # Validate unique phone (if phone is provided)
        if user_in.phone:
            existing_phone = self.user_repo.get_by_phone(user_in.phone)
            if existing_phone:
                raise APIException(status_code=400, detail="A user with this phone number is already registered")

        hashed = hash_password(user_in.password)
        user = self.user_repo.create_user(user_in, hashed)
        logger.info(f"Registered user: {user.email} with Role: {user.role}")
        return user

    def authenticate_user(self, login_in: UserLogin) -> TokenResponse:
        """
        Validates user credentials and issues tokens.
        """
        user = self.user_repo.get_by_email(login_in.email)
        if not user or not verify_password(login_in.password, user.password_hash):
            raise CredentialException(detail="Invalid email or password")
        
        if not user.is_active:
            raise APIException(status_code=403, detail="User account is deactivated")

        access = create_access_token(data={"sub": user.email, "role": user.role})
        refresh = create_refresh_token(data={"sub": user.email, "role": user.role})
        return TokenResponse(
            access_token=access,
            refresh_token=refresh,
            token_type="bearer",
            expires_in=30 * 60 # 30 mins
        )

    def refresh_user_token(self, refresh_token: str) -> TokenResponse:
        """
        Validates refresh token and issues a new pair of access and refresh tokens.
        """
        payload = verify_token(refresh_token)
        if not payload or payload.type != "refresh":
            raise CredentialException(detail="Invalid or expired refresh token")
        
        user = self.user_repo.get_by_email(payload.sub)
        if not user or not user.is_active:
            raise CredentialException(detail="User not found or deactivated")

        # Create new tokens
        access = create_access_token(data={"sub": user.email, "role": user.role})
        new_refresh = create_refresh_token(data={"sub": user.email, "role": user.role})
        return TokenResponse(
            access_token=access,
            refresh_token=new_refresh,
            token_type="bearer",
            expires_in=30 * 60
        )

    def logout_user(self, token: str) -> None:
        """
        Blacklists the provided JWT token to invalidate active session.
        """
        blacklist_token(token)
        logger.info("Blacklisted session token on logout.")

    def update_profile(self, user: User, profile_in: UserUpdateProfile) -> User:
        """
        Updates profile fields like full name or phone.
        """
        if profile_in.phone and profile_in.phone != user.phone:
            existing = self.user_repo.get_by_phone(profile_in.phone)
            if existing:
                raise APIException(status_code=400, detail="This phone number is already taken")

        return self.user_repo.update_profile_details(
            user, 
            full_name=profile_in.full_name, 
            phone=profile_in.phone
        )

    def change_password(self, user: User, password_in: UserChangePassword) -> User:
        """
        Verifies current password and sets new password.
        """
        if not verify_password(password_in.current_password, user.password_hash):
            raise APIException(status_code=400, detail="Incorrect current password")

        new_hash = hash_password(password_in.new_password)
        return self.user_repo.update_password(user, new_hash)

    def forgot_password_structure_only(self, email: str) -> dict:
        """
        ForgotPassword structure stub. Exposes interface ready for email link dispatch.
        """
        user = self.user_repo.get_by_email(email)
        if not user:
            # For security reasons, do not explicitly disclose if email exists
            return {"detail": "If the email is registered, a reset link will be sent."}
            
        logger.info(f"Triggered forgot-password workflow for user: {email} (link compilation stub).")
        return {"detail": "If the email is registered, a reset link will be sent."}

    def verify_email_structure_only(self, user: User) -> dict:
        """
        EmailVerification structure stub. Integrates with activation logic.
        """
        user.is_verified = True
        self.db.add(user)
        self.db.commit()
        logger.info(f"Verified email verification status for user: {user.email}")
        return {"detail": "Email verified successfully."}
