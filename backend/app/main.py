from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
from dotenv import load_dotenv
import os
import logging

from app.routes import auth_router, dashboard_router, metrics_router, users_router
# from app.database import init_db, close_db  # Commented out for testing

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application lifespan manager.
    Handles database initialization on startup and cleanup on shutdown.
    """
    try:
        # Startup: Initialize database
        logger.info("Initializing database...")
        # await init_db()  # Commented out for testing
        logger.info("Database initialization skipped for testing")
        yield
    except Exception as e:
        logger.error(f"Error during startup: {e}")
        raise
    finally:
        # Shutdown: Close database connections
        logger.info("Closing database connections...")
        # await close_db()  # Commented out for testing
        logger.info("Database connections closed (skipped for testing)")

# Initialize FastAPI app without lifespan manager for testing
app = FastAPI(
    title="Dashboard Analytics API",
    description="A comprehensive dashboard analytics API built with FastAPI",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    # lifespan=lifespan  # Temporarily disabled
)

# Configure CORS
origins = os.getenv("CORS_ORIGINS", "http://localhost:3000,http://localhost:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    """
    Global exception handler for unhandled exceptions.
    """
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "detail": "Internal server error",
            "type": "internal_error"
        }
    )

# Include routers with API prefix
app.include_router(auth_router, prefix="/api/auth", tags=["Authentication"])
app.include_router(metrics_router, prefix="/api/metrics", tags=["Metrics"])
app.include_router(dashboard_router, prefix="/api/dashboard", tags=["Dashboard"])
app.include_router(users_router, prefix="/api/users", tags=["Users"])

@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "Dashboard Analytics API",
        "version": "1.0.0",
        "status": "running",
        "docs_url": "/docs"
    }

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "dashboard-analytics-api",
        "version": "1.0.0"
    }

@app.get("/api/info")
async def api_info():
    """API information endpoint"""
    return {
        "title": "Dashboard Analytics API",
        "version": "1.0.0",
        "description": "A comprehensive dashboard analytics API built with FastAPI",
        "endpoints": {
            "auth": "/api/auth",
            "metrics": "/api/metrics",
            "dashboard": "/api/dashboard",
            "users": "/api/users"
        },
        "documentation": {
            "swagger": "/docs",
            "redoc": "/redoc"
        }
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )