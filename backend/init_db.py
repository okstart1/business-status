#!/usr/bin/env python3
"""
Database initialization script.
Creates all tables and optionally seeds with sample data.
"""
import asyncio
import sys
import os
from pathlib import Path

# Add the backend directory to Python path
backend_dir = Path(__file__).parent
sys.path.insert(0, str(backend_dir))

from app.database.connection import engine, Base
from app.models.user import User
from app.models.metric import Metric
from app.models.dashboard import DashboardConfig
from app.utils.security import get_password_hash
from sqlalchemy.ext.asyncio import AsyncSession
from datetime import datetime, timedelta
import uuid

async def init_db():
    """Initialize database tables."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

async def create_sample_user():
    """Create a sample user for testing."""
    async with AsyncSession(engine) as session:
        # Check if sample user exists
        from sqlalchemy import select
        result = await session.execute(
            select(User).where(User.email == "admin@example.com")
        )
        existing_user = result.scalar_one_or_none()

        if existing_user:
            print("Sample user already exists")
            return existing_user

        # Create sample user
        sample_user = User(
            email="admin@example.com",
            username="admin",
            hashed_password=get_password_hash("admin123"),
            is_active=True,
            is_superuser=True
        )

        session.add(sample_user)
        await session.commit()
        await session.refresh(sample_user)

        print(f"Created sample user: {sample_user.email}")
        return sample_user

async def create_sample_metrics(user: User):
    """Create sample metrics for testing."""
    async with AsyncSession(engine) as session:
        # Sample metrics data
        sample_metrics = [
            {
                "metric_name": "revenue",
                "metric_value": 15000.50,
                "metric_type": "gauge",
                "metadata": {"currency": "USD", "period": "monthly"}
            },
            {
                "metric_name": "users_active",
                "metric_value": 1250,
                "metric_type": "gauge",
                "metadata": {"period": "daily"}
            },
            {
                "metric_name": "conversion_rate",
                "metric_value": 3.2,
                "metric_type": "gauge",
                "metadata": {"unit": "percentage"}
            },
            {
                "metric_name": "page_views",
                "metric_value": 8500,
                "metric_type": "counter",
                "metadata": {"period": "daily"}
            },
            {
                "metric_name": "response_time",
                "metric_value": 245.8,
                "metric_type": "gauge",
                "metadata": {"unit": "milliseconds"}
            }
        ]

        # Create metrics with different timestamps (last 7 days)
        base_time = datetime.utcnow()

        for i, metric_data in enumerate(sample_metrics):
            # Create multiple data points for each metric over the last week
            for day in range(7):
                timestamp = base_time - timedelta(days=day, hours=i)

                # Add some variation to the values
                variation = 1 + (day * 0.05) + (i * 0.02)
                adjusted_value = metric_data["metric_value"] * variation

                metric = Metric(
                    metric_name=metric_data["metric_name"],
                    metric_value=adjusted_value,
                    metric_type=metric_data["metric_type"],
                    meta_data=metric_data["metadata"],
                    timestamp=timestamp,
                    user_id=user.id
                )

                session.add(metric)

        await session.commit()
        print(f"Created {len(sample_metrics) * 7} sample metrics")

async def create_sample_dashboard(user: User):
    """Create a sample dashboard configuration."""
    async with AsyncSession(engine) as session:
        # Check if sample dashboard exists
        from sqlalchemy import select
        result = await session.execute(
            select(DashboardConfig).where(
                DashboardConfig.user_id == user.id,
                DashboardConfig.name == "Default Dashboard"
            )
        )
        existing_dashboard = result.scalar_one_or_none()

        if existing_dashboard:
            print("Sample dashboard already exists")
            return existing_dashboard

        # Sample dashboard configuration
        dashboard_config = {
            "layout": "grid",
            "widgets": [
                {
                    "id": "revenue_widget",
                    "type": "metric",
                    "title": "Monthly Revenue",
                    "metric_name": "revenue",
                    "position": {"x": 0, "y": 0, "w": 6, "h": 4}
                },
                {
                    "id": "users_widget",
                    "type": "metric",
                    "title": "Active Users",
                    "metric_name": "users_active",
                    "position": {"x": 6, "y": 0, "w": 6, "h": 4}
                },
                {
                    "id": "conversion_widget",
                    "type": "chart",
                    "title": "Conversion Rate Trend",
                    "metric_name": "conversion_rate",
                    "chart_type": "line",
                    "position": {"x": 0, "y": 4, "w": 12, "h": 6}
                }
            ],
            "theme": "light",
            "refresh_interval": 30
        }

        dashboard = DashboardConfig(
            user_id=user.id,
            name="Default Dashboard",
            description="Sample dashboard with key business metrics",
            config_json=dashboard_config,
            is_default=True
        )

        session.add(dashboard)
        await session.commit()
        await session.refresh(dashboard)

        print(f"Created sample dashboard: {dashboard.name}")
        return dashboard

async def main():
    """Main initialization function."""
    print("Initializing database...")

    try:
        # Initialize database tables
        await init_db()
        print("✅ Database tables created successfully")

        # Create sample data if requested
        if len(sys.argv) > 1 and sys.argv[1] == "--with-sample-data":
            print("\nCreating sample data...")

            # Create sample user
            user = await create_sample_user()

            # Create sample metrics
            await create_sample_metrics(user)

            # Create sample dashboard
            await create_sample_dashboard(user)

            print("\n✅ Sample data created successfully")
            print(f"Sample user credentials:")
            print(f"  Email: admin@example.com")
            print(f"  Password: admin123")

        print("\n🎉 Database initialization completed!")

    except Exception as e:
        print(f"❌ Error during initialization: {e}")
        sys.exit(1)

if __name__ == "__main__":
    asyncio.run(main())