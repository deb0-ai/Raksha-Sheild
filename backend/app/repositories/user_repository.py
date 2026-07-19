from typing import Optional
from sqlalchemy.orm import Session
from sqlalchemy import select
from app.models.user import User
from app.repositories.base_repository import BaseRepository
from app.schemas.auth import UserRegister

class UserRepository(BaseRepository[User]):
    def __init__(self, db: Session):
        super().__init__(User, db)

    def get_by_email(self, email: str, include_deleted: bool = False) -> Optional[User]:
        statement = select(User).where(User.email == email)
        if not include_deleted:
            statement = statement.where(User.deleted_at == None)
        return self.db.execute(statement).scalar_one_or_none()

    def get_by_phone(self, phone: str, include_deleted: bool = False) -> Optional[User]:
        statement = select(User).where(User.phone == phone)
        if not include_deleted:
            statement = statement.where(User.deleted_at == None)
        return self.db.execute(statement).scalar_one_or_none()

    def create_user(self, obj_in: UserRegister, password_hash: str) -> User:
        """
        Creates a user by hashing their password and mapping values to password_hash field.
        """
        db_obj_data = obj_in.model_dump()
        db_obj_data.pop("password", None)
        db_obj_data.pop("confirm_password", None)
        db_obj_data["password_hash"] = password_hash
        return super().create(db_obj_data)

    def update_password(self, user: User, new_password_hash: str) -> User:
        """
        Updates a user's password in the database.
        """
        return self.update(user, {"password_hash": new_password_hash})

    def update_profile_details(self, user: User, full_name: Optional[str], phone: Optional[str]) -> User:
        """
        Updates user details like name or phone.
        """
        update_data = {}
        if full_name is not None:
            update_data["full_name"] = full_name
        if phone is not None:
            update_data["phone"] = phone
        return self.update(user, update_data)
