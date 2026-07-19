import logging
import redis
from sqlalchemy.orm import Session
from app.core.config import settings
from app.orchestrator.agent_registry import register_agent, BaseAgent

logger = logging.getLogger("raksha_shield.orchestrator.agents.dashboard_agent")

@register_agent
class DashboardAgent(BaseAgent):
    async def execute(self, context: dict, db: Session) -> dict:
        """
        Refreshes dashboard state by clearing Redis cache key segments,
        ensuring real-time statistics updates on officer screens.
        """
        logger.info("DashboardAgent invalidating Redis caches to update statistics...")

        cleaned_keys = []
        if settings.REDIS_URL:
            try:
                # Instantiates short-timeout client to flush keys
                client = redis.from_url(settings.REDIS_URL, decode_responses=True, socket_timeout=1.0)
                cache_keys = [
                    "dashboard:overview",
                    "dashboard:scams",
                    "dashboard:risk",
                    "dashboard:location",
                    "dashboard:counterfeit",
                    "dashboard:graph",
                    "dashboard:officers",
                    "dashboard:alerts"
                ]
                client.delete(*cache_keys)
                cleaned_keys = cache_keys
                logger.info("Successfully invalidated Command Center dashboard caches.")
            except Exception as e:
                logger.debug(f"Redis cache offline during flush. Dynamic refresh active. Error: {str(e)}")

        return {
            "invalidated_cache_keys": cleaned_keys,
            "dashboard_agent_completed": True
        }
