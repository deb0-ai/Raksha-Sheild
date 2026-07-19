from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware
import time
import logging

logger = logging.getLogger("raksha_shield.request_logger")

class RequestLoggerMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        start_time = time.time()
        
        path = request.url.path
        method = request.method
        
        logger.info(f"Incoming Request: {method} {path}")
        
        try:
            response = await call_next(request)
            process_time = time.time() - start_time
            response.headers["X-Process-Time"] = f"{process_time:.4f}s"
            
            logger.info(
                f"Request Completed: {method} {path} - Status: {response.status_code} - Duration: {process_time:.4f}s"
            )
            return response
        except Exception as e:
            process_time = time.time() - start_time
            logger.error(
                f"Request Failed: {method} {path} - Error: {str(e)} - Duration: {process_time:.4f}s",
                exc_info=True
            )
            raise e
