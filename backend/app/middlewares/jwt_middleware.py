from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware
from app.utils.jwt import verify_token
import logging

logger = logging.getLogger("raksha_shield.jwt_middleware")

class JWTMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        # Extract JWT and bind user payload details to request state if available
        auth_header = request.headers.get("Authorization")
        request.state.user = None
        
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header.split(" ")[1]
            try:
                payload = verify_token(token)
                if payload:
                    request.state.user = payload
            except Exception as e:
                logger.warning(f"Failed to decode token in middleware: {str(e)}")

        response = await call_next(request)
        return response
