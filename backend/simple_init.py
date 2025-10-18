#!/usr/bin/env python3
"""
Simple database initialization script that avoids circular imports.
"""
import asyncio
import sys
import os
from pathlib import Path

# Add the backend directory to Python path
backend_dir = Path(__file__).parent
sys.path.insert(0, str(backend_dir))

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import declarative_base
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Database configuration
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql+asyncpg://dashboard_user:dashboard_password@localhost:5433/dashboard_analytics"
)

# Create async engine
engine = create_async_engine(DATABASE_URL, echo=True)
Base = declarative_base()

async def main():
    """Initialize database and create sample data."""
    try:
        print("Creating database tables...")

        # Import models to register them with Base
        from app.models.user import User
        from app.models.metric import Metric
        from app.models.dashboard import DashboardConfig

        # Create all tables
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)

        print("✅ Database tables created successfully!")
        print("\n🎉 Database initialization completed!")

    except Exception as e:
        print(f"❌ Error during initialization: {e}")
        sys.exit(1)
    finally:
        await engine.dispose()

if __name__ == "__main__":
    asyncio.run(main())