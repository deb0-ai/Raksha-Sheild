import json
import logging
from typing import Dict, Any, List
import redis
from sqlalchemy.orm import Session
from app.core.config import settings
from app.repositories.dashboard_repository import DashboardRepository

logger = logging.getLogger("raksha_shield.services.dashboard_service")

class DashboardService:
    def __init__(self, db: Session):
        self.db = db
        self.repo = DashboardRepository(db)
        self.redis_client = None

        # Optional Redis connection hook
        if settings.REDIS_URL:
            try:
                # Try connection to Redis with short socket timeout to prevent blocking FastAPI thread
                self.redis_client = redis.from_url(
                    settings.REDIS_URL, 
                    decode_responses=True, 
                    socket_timeout=1.5
                )
                # Test connection
                self.redis_client.ping()
                logger.info("Connected to Redis cache for Dashboard Analytics.")
            except Exception as e:
                logger.debug(f"Redis cache offline: {str(e)}. Dynamic direct queries active.")

    def _get_cached_or_execute(self, key: str, func, expire_seconds: int = 300) -> Any:
        """
        Generic caching wrapper. Reads from Redis if active, executing and caching
        the query results on miss. Fails back to direct execution on connection errors.
        """
        if self.redis_client:
            try:
                cached_data = self.redis_client.get(key)
                if cached_data:
                    return json.loads(cached_data)
            except Exception as e:
                logger.warning(f"Failed to read from Redis cache: {str(e)}")

        # Execute direct data retrieval
        result = func()

        if self.redis_client:
            try:
                self.redis_client.setex(key, expire_seconds, json.dumps(result))
            except Exception as e:
                logger.warning(f"Failed to write to Redis cache: {str(e)}")

        return result

    def get_overview(self) -> dict:
        return self._get_cached_or_execute(
            "dashboard:overview", 
            self.repo.get_overview, 
            expire_seconds=60  # Cache overview for 1 minute
        )

    def get_scams(self) -> dict:
        return self._get_cached_or_execute(
            "dashboard:scams", 
            self.repo.get_scams, 
            expire_seconds=300  # Cache heavy trend calculations for 5 minutes
        )

    def get_risk(self) -> dict:
        return self._get_cached_or_execute(
            "dashboard:risk", 
            self.repo.get_risk, 
            expire_seconds=120
        )

    def get_location(self) -> dict:
        return self._get_cached_or_execute(
            "dashboard:location", 
            self.repo.get_location, 
            expire_seconds=300
        )

    def get_counterfeit(self) -> dict:
        return self._get_cached_or_execute(
            "dashboard:counterfeit", 
            self.repo.get_counterfeit, 
            expire_seconds=120
        )

    def get_graph_analytics(self) -> dict:
        return self._get_cached_or_execute(
            "dashboard:graph", 
            self.repo.get_graph_analytics, 
            expire_seconds=180
        )

    def get_officers(self) -> dict:
        return self._get_cached_or_execute(
            "dashboard:officers", 
            self.repo.get_officers, 
            expire_seconds=180
        )

    def get_alerts(self) -> List[dict]:
        # Live alerts cache limit: 10 seconds to keep updates near-real-time
        return self._get_cached_or_execute(
            "dashboard:alerts", 
            self.repo.get_alerts, 
            expire_seconds=10
        )

    # Legacy method wrapper for backward compatibility with main.py references
    def get_dashboard_stats(self) -> Any:
        from app.schemas.dashboard import DashboardStats
        overview = self.repo.get_overview()
        scams = self.repo.get_scams()
        risk = self.repo.get_risk()
        return DashboardStats(
            total_complaints=overview["total_complaints"],
            pending_complaints=overview["pending_investigations"],
            under_investigation=overview["open_cases"] - overview["pending_investigations"],
            resolved_complaints=overview["closed_cases"],
            dismissed_complaints=0,
            system_risk_level="High" if risk["average_risk_score"] > 60 else "Medium",
            category_distribution=scams["top_scam_categories"],
            recent_activity=[]
        )
