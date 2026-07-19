from typing import Generator
from app.database.database import SessionLocal

def get_db() -> Generator:
    """
    Dependency generator for PostgreSQL database sessions.
    Ensures sessions are closed after request lifecycle completes.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
