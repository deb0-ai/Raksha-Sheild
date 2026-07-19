import time
import logging
import redis
from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse
from typing import Dict, Tuple, Optional
from app.core.config import settings

logger = logging.getLogger("raksha_shield.middleware.rate_limit")

class RateLimitMiddleware(BaseHTTPMiddleware):
    def __init__(self, app, requests_per_minute: int = 60):
        super().__init__(app)
        self.requests_per_minute = requests_per_minute
        self.client_records: Dict[str, Tuple[int, float]] = {}
        
        # Instantiate Redis client if configuration exists
        self.redis_client = None
        if settings.REDIS_URL:
            try:
                client = redis.from_url(
                    settings.REDIS_URL, 
                    decode_responses=True, 
                    socket_timeout=0.1,
                    socket_connect_timeout=0.1,
                    retry_on_timeout=False
                )
                client.ping()
                self.redis_client = client
                logger.info("Redis rate-limiting cluster client successfully initialized and verified.")
            except Exception as e:
                logger.warning(f"Redis rate-limiter offline. Falling back to local in-memory token buckets. Error: {str(e)}")

    async def dispatch(self, request: Request, call_next):
        client_ip = request.client.host if request.client else "unknown"
        current_time = time.time()

        limit_exceeded = False

        if self.redis_client:
            try:
                # Key format: ratelimit:127.0.0.1
                redis_key = f"ratelimit:{client_ip}"
                
                # Execute pipeline checks to ensure atomic increments and TTL constraints
                pipe = self.redis_client.pipeline()
                pipe.incr(redis_key)
                pipe.ttl(redis_key)
                current_hits, ttl = pipe.execute()

                # If first hit, set expiration of 60 seconds
                if current_hits == 1 or ttl < 0:
                    self.redis_client.expire(redis_key, 60)
                
                if current_hits > self.requests_per_minute:
                    limit_exceeded = True
            except Exception as e:
                logger.debug(f"Redis hit registry failed. Executing local fallback handler. Error: {str(e)}")
                limit_exceeded = self._local_rate_limit_check(client_ip, current_time)
        else:
            limit_exceeded = self._local_rate_limit_check(client_ip, current_time)

        if limit_exceeded:
            return JSONResponse(
                status_code=429,
                content={
                    "detail": "Too many requests. Rate limit exceeded.",
                    "client_ip": client_ip,
                    "limit_per_minute": self.requests_per_minute
                }
            )

        response = await call_next(request)
        return response

    def _local_rate_limit_check(self, client_ip: str, current_time: float) -> bool:
        """
        Local in-memory token bucket fallback check.
        """
        record = self.client_records.get(client_ip)
        if record:
            count, last_reset = record
            if current_time - last_reset < 60:
                if count >= self.requests_per_minute:
                    return True
                self.client_records[client_ip] = (count + 1, last_reset)
            else:
                self.client_records[client_ip] = (1, current_time)
        else:
            self.client_records[client_ip] = (1, current_time)
        return False
