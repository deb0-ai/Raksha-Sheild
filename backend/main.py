import threading
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import os


from app.core.config import settings
from app.core.logging import logger
from app.utils.exceptions import (
    APIException, 
    api_exception_handler, 
    validation_exception_handler, 
    general_exception_handler
)

# Import Custom Middlewares
from app.middlewares.jwt_middleware import JWTMiddleware
from app.middlewares.rate_limit import RateLimitMiddleware
from app.middlewares.logger import RequestLoggerMiddleware

# Import Routers
from app.api.v1.routers import (
    auth, complaints, scam, investigation, graph, heatmap,
    counterfeit, chatbot, reports, dashboard, notifications, websocket,
    orchestrator, prediction, xai
)

# Initialize FastAPI App with Swagger and ReDoc configurations
app = FastAPI(
    title=settings.APP_NAME,
    description="Raksha Shield - Unified AI Cyber Fraud Intelligence Platform",
    version="1.0.0",
    docs_url="/docs" if settings.DEBUG else None,
    redoc_url="/redoc" if settings.DEBUG else None,
)

# Apply Middlewares (executed in reverse order of addition)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS.split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(RateLimitMiddleware, requests_per_minute=100)
app.add_middleware(JWTMiddleware)
app.add_middleware(RequestLoggerMiddleware)

# Register Custom Exception Handlers
app.add_exception_handler(APIException, api_exception_handler)
app.add_exception_handler(RequestValidationError, validation_exception_handler)
app.add_exception_handler(Exception, general_exception_handler)

# Include v1 Routers under /api/v1 prefix
app.include_router(auth.router, prefix="/api/v1")
app.include_router(complaints.router, prefix="/api/v1")
app.include_router(scam.router, prefix="/api/v1")
app.include_router(investigation.router, prefix="/api/v1")
app.include_router(graph.router, prefix="/api/v1")
app.include_router(heatmap.router, prefix="/api/v1")
app.include_router(counterfeit.router, prefix="/api/v1")
app.include_router(chatbot.router, prefix="/api/v1")
app.include_router(reports.router, prefix="/api/v1")
app.include_router(dashboard.router, prefix="/api/v1")
app.include_router(notifications.router, prefix="/api/v1")
app.include_router(websocket.router, prefix="/api/v1")
app.include_router(orchestrator.router, prefix="/api/v1")
app.include_router(prediction.router, prefix="/api/v1")
app.include_router(xai.router, prefix="/api/v1")

@app.on_event("startup")
def startup_event():
    logger.info("Initializing Raksha Shield Backend Application Services...")
    logger.info("Raksha Shield Backend API: http://localhost:8000")
    logger.info("Raksha Shield Swagger Documentation: http://localhost:8000/docs")
    try:
        from app.database.database import Base, engine
        from app.models import (
            user, complaint, audit_log, chat, counterfeit_case,
            fraud_entity, fraud_relation, investigation, notification,
            orchestrator, prediction, report, scam_analysis, xai
        )
        Base.metadata.create_all(bind=engine)
        logger.info("Database tables verified/created successfully.")
    except Exception as e:
        logger.error(f"Error during database initialization: {e}")

    # Load data from Excel storage in background so it doesn't block server startup
    def _excel_sync():
        try:
            from app.database.session import SessionLocal
            from app.database.excel_sync import import_tables_from_excel
            db = SessionLocal()
            try:
                import_tables_from_excel(db)
                logger.info("Excel data sync completed successfully.")
            finally:
                db.close()
        except Exception as e:
            logger.error(f"Error during Excel data sync: {e}")

    t = threading.Thread(target=_excel_sync, daemon=True)
    t.start()

@app.on_event("shutdown")
def shutdown_event():
    logger.info("Shutting down Raksha Shield Backend Application Services...")

@app.get("/api/status", tags=["Health Check"])
def health_check():
    """
    Direct health status checking endpoint.
    """
    return {
        "status": "Online",
        "app_name": settings.APP_NAME,
        "environment": settings.APP_ENV,
        "version": "1.0.0"
    }

@app.get("/api/health", tags=["Health Check"])
def health_endpoint():
    """
    Detailed health check status shortcut.
    """
    return {
        "status": "Online",
        "services": {
            "postgres": "configured/offline",
            "redis": "configured/offline",
            "neo4j": "configured/offline",
            "gemini": "active"
        }
    }

# Serve frontend built files dynamically
frontend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend", "dist"))

if os.path.exists(frontend_dir):
    # Mount assets folder
    assets_dir = os.path.join(frontend_dir, "assets")
    if os.path.exists(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    @app.get("/{catchall:path}", tags=["Frontend"])
    async def serve_frontend(request: Request, catchall: str):
        # Exclude API endpoints and WebSocket endpoints from catchall
        if catchall.startswith("api") or catchall.startswith("ws"):
            return None
        
        # If the file exists directly in frontend_dir root (e.g. favicon.svg, index.html)
        file_path = os.path.join(frontend_dir, catchall)
        if os.path.exists(file_path) and os.path.isfile(file_path):
            return FileResponse(file_path)
            
        # Fallback to index.html for Single Page Application routing (React Router)
        index_path = os.path.join(frontend_dir, "index.html")
        if os.path.exists(index_path):
            return FileResponse(index_path)
        return {"error": "Frontend build files not found."}
else:
    logger.warning(f"Frontend built directory not found at {frontend_dir}")



if __name__ == "__main__":
    import uvicorn
    import os
    base_dir = os.path.dirname(os.path.abspath(__file__))
    app_dir = os.path.join(base_dir, "app")
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        reload_dirs=[app_dir],
        log_level="info"
    )

