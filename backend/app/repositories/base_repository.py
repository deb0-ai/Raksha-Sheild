from typing import TypeVar, Generic, List, Optional, Type, Any
from sqlalchemy.orm import Session
from sqlalchemy import select
from app.database.database import BaseModel

ModelType = TypeVar("ModelType", bound=BaseModel)

class BaseRepository(Generic[ModelType]):
    def __init__(self, model: Type[ModelType], db: Session):
        self.model = model
        self.db = db

    def get_by_id(self, id: Any, include_deleted: bool = False) -> Optional[ModelType]:
        """
        Retrieves a record by its UUID.
        Filters out soft-deleted items unless include_deleted=True.
        """
        if include_deleted:
            return self.db.get(self.model, id)
        
        # Check active items
        statement = select(self.model).where(
            self.model.id == id,
            self.model.deleted_at == None
        )
        return self.db.execute(statement).scalar_one_or_none()

    def list(
        self, 
        skip: int = 0, 
        limit: int = 100, 
        include_deleted: bool = False
    ) -> List[ModelType]:
        """
        Lists records with optional pagination.
        """
        statement = select(self.model)
        if not include_deleted:
            statement = statement.where(self.model.deleted_at == None)
        
        statement = statement.offset(skip).limit(limit)
        return list(self.db.execute(statement).scalars().all())

    def create(self, obj_in_data: dict) -> ModelType:
        """
        Generic create handler.
        """
        db_obj = self.model(**obj_in_data)
        self.db.add(db_obj)
        self.db.commit()
        self.db.refresh(db_obj)
        from app.database.excel_sync import export_table_to_excel
        export_table_to_excel(self.db, self.model)
        return db_obj

    def update(self, db_obj: ModelType, obj_in_data: dict) -> ModelType:
        """
        Generic update handler.
        """
        for field, value in obj_in_data.items():
            if hasattr(db_obj, field):
                setattr(db_obj, field, value)
        
        self.db.add(db_obj)
        self.db.commit()
        self.db.refresh(db_obj)
        from app.database.excel_sync import export_table_to_excel
        export_table_to_excel(self.db, self.model)
        return db_obj

    def delete(self, db_obj: ModelType, soft_delete: bool = True) -> ModelType:
        """
        Performs soft delete by default, or database row removal if soft_delete=False.
        """
        if soft_delete:
            db_obj.soft_delete()
            self.db.add(db_obj)
        else:
            self.db.delete(db_obj)
            
        self.db.commit()
        from app.database.excel_sync import export_table_to_excel
        export_table_to_excel(self.db, self.model)
        return db_obj
