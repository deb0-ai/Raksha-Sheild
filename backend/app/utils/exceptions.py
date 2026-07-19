from fastapi import HTTPException, status
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from fastapi import Request

# Custom Base Exception for Raksha Shield
class APIException(HTTPException):
    def __init__(self, status_code: int, detail: str, success: bool = False):
        super().__init__(status_code=status_code, detail=detail)
        self.success = success

class CredentialException(APIException):
    def __init__(self, detail: str = "Invalid email or password"):
        super().__init__(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=detail,
            success=False
        )

class ForbiddenException(APIException):
    def __init__(self, detail: str = "Access denied"):
        super().__init__(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=detail,
            success=False
        )

class NotFoundException(APIException):
    def __init__(self, detail: str = "Resource not found"):
        super().__init__(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=detail,
            success=False
        )

class UserAlreadyExistsException(APIException):
    def __init__(self, detail: str = "A user with this email is already registered"):
        super().__init__(
            status_code=status.HTTP_409_CONFLICT,
            detail=detail,
            success=False
        )

# Global Exception Handlers that format output matching custom API response format
async def api_exception_handler(request: Request, exc: APIException) -> JSONResponse:
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "success": exc.success,
            "status_code": exc.status_code,
            "message": exc.detail,
            "data": None
        }
    )

async def validation_exception_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
    # Custom format for pydantic validation exceptions
    errors = exc.errors()
    formatted_errors = []
    for err in errors:
        loc = " -> ".join(str(l) for l in err.get("loc", []))
        msg = err.get("msg", "")
        formatted_errors.append(f"[{loc}]: {msg}")
        
    # Log the exact error to backend logs
    from app.core.logging import logger
    logger.error(f"Pydantic Validation Error (422): {formatted_errors}")
        
    return JSONResponse(
        status_code=422,
        content={
            "success": False,
            "status_code": 422,
            "message": "Validation failed",
            "data": {"errors": formatted_errors}
        }
    )


async def general_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    from app.core.logging import logger
    logger.error(f"Unhandled Server Exception: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "status_code": 500,
            "message": "An internal server error occurred.",
            "data": None
        }
    )
