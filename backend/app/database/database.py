import uuid
from datetime import datetime, timezone
from sqlalchemy import create_engine, DateTime, Uuid
from sqlalchemy.orm import sessionmaker, DeclarativeBase, Mapped, mapped_column
from app.core.config import settings

# Setup SQLAlchemy 2.0 Engine (with fallback to SQLite if PostgreSQL is offline)
db_url = settings.DATABASE_URL
use_sqlite = False

if "postgresql" in db_url:
    try:
        from urllib.parse import urlparse
        import socket
        parsed = urlparse(db_url)
        host = parsed.hostname or "localhost"
        port = parsed.port or 5432
        
        # Test TCP connection
        s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        s.settimeout(1.0)
        s.connect((host, port))
        s.close()
    except Exception:
        use_sqlite = True
        db_url = "sqlite:///raksha_shield.db"

if use_sqlite or "sqlite" in db_url:
    engine = create_engine(
        db_url,
        connect_args={"check_same_thread": False}
    )
else:
    engine = create_engine(
        db_url,
        pool_pre_ping=True,
        pool_size=5,
        max_overflow=10,
        pool_timeout=10,
        echo=False
    )

# Session Local factory
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

# Declarative Base for ORM models
class Base(DeclarativeBase):
    pass

class BaseModel(Base):
    """
    Abstract Base Model offering UUIDv4 primary keys and soft delete support.
    """
    __abstract__ = True

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), 
        default=lambda: datetime.now(timezone.utc)
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc)
    )
    deleted_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), 
        nullable=True, 
        default=None
    )

    def soft_delete(self) -> None:
        self.deleted_at = datetime.now(timezone.utc)
