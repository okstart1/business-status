"""
Metrics routes for creating, retrieving, and analyzing application metrics.
"""
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_, desc
from sqlalchemy.orm import selectinload
from typing import List, Optional
from datetime import datetime, timedelta
from uuid import UUID

from app.database import get_db
from app.models.user import User
from app.models.metric import Metric
from app.schemas.metric import (
    MetricCreate,
    MetricResponse,
    MetricUpdate,
    MetricSummary,
    MetricTrend,
    MetricListParams,
    MetricType
)
from app.routes.auth import get_current_active_user

router = APIRouter()

@router.post("/", response_model=MetricResponse)
async def create_metric(
    metric_data: MetricCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Create a new metric entry.

    Stores a new metric data point for the authenticated user.
    The timestamp defaults to the current time if not provided.
    """
    metric = Metric(
        metric_name=metric_data.metric_name,
        metric_value=metric_data.metric_value,
        metric_type=metric_data.metric_type.value,
        metadata=metric_data.metadata or {},
        timestamp=metric_data.timestamp or datetime.utcnow(),
        user_id=current_user.id
    )

    db.add(metric)
    await db.commit()
    await db.refresh(metric)

    return MetricResponse.model_validate(metric)

@router.get("/", response_model=List[MetricResponse])
async def list_metrics(
    metric_name: Optional[str] = Query(None, description="Filter by metric name"),
    metric_type: Optional[MetricType] = Query(None, description="Filter by metric type"),
    start_date: Optional[datetime] = Query(None, description="Start date for filtering"),
    end_date: Optional[datetime] = Query(None, description="End date for filtering"),
    limit: int = Query(100, ge=1, le=1000, description="Number of records to return"),
    offset: int = Query(0, ge=0, description="Number of records to skip"),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    List metrics for the authenticated user.

    Supports filtering by metric name, type, and date range.
    Results are paginated and ordered by timestamp (most recent first).
    """
    query = select(Metric).where(Metric.user_id == current_user.id)

    # Apply filters
    if metric_name:
        query = query.where(Metric.metric_name == metric_name)

    if metric_type:
        query = query.where(Metric.metric_type == metric_type.value)

    if start_date:
        query = query.where(Metric.timestamp >= start_date)

    if end_date:
        query = query.where(Metric.timestamp <= end_date)

    # Order by timestamp (most recent first) and apply pagination
    query = query.order_by(desc(Metric.timestamp)).offset(offset).limit(limit)

    result = await db.execute(query)
    metrics = result.scalars().all()

    return [MetricResponse.model_validate(metric) for metric in metrics]

@router.get("/summary", response_model=List[MetricSummary])
async def get_metrics_summary(
    metric_name: Optional[str] = Query(None, description="Filter by specific metric name"),
    days: int = Query(30, ge=1, le=365, description="Number of days to include in summary"),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Get aggregated metrics summary.

    Returns statistical summary (count, avg, min, max, latest) for each metric
    within the specified time period.
    """
    # Calculate date range
    end_date = datetime.utcnow()
    start_date = end_date - timedelta(days=days)

    # Base query for the user and date range
    base_query = select(Metric).where(
        and_(
            Metric.user_id == current_user.id,
            Metric.timestamp >= start_date,
            Metric.timestamp <= end_date
        )
    )

    # Filter by metric name if provided
    if metric_name:
        base_query = base_query.where(Metric.metric_name == metric_name)

    # Aggregate query
    summary_query = select(
        Metric.metric_name,
        func.count(Metric.id).label('count'),
        func.avg(Metric.metric_value).label('avg_value'),
        func.min(Metric.metric_value).label('min_value'),
        func.max(Metric.metric_value).label('max_value')
    ).where(
        and_(
            Metric.user_id == current_user.id,
            Metric.timestamp >= start_date,
            Metric.timestamp <= end_date
        )
    ).group_by(Metric.metric_name)

    if metric_name:
        summary_query = summary_query.where(Metric.metric_name == metric_name)

    result = await db.execute(summary_query)
    summaries = result.all()

    # Get latest values for each metric
    summary_list = []
    for summary in summaries:
        # Get latest value for this metric
        latest_query = select(Metric).where(
            and_(
                Metric.user_id == current_user.id,
                Metric.metric_name == summary.metric_name,
                Metric.timestamp >= start_date,
                Metric.timestamp <= end_date
            )
        ).order_by(desc(Metric.timestamp)).limit(1)

        latest_result = await db.execute(latest_query)
        latest_metric = latest_result.scalar_one_or_none()

        if latest_metric:
            summary_list.append(MetricSummary(
                metric_name=summary.metric_name,
                count=summary.count,
                avg_value=float(summary.avg_value),
                min_value=float(summary.min_value),
                max_value=float(summary.max_value),
                latest_value=float(latest_metric.metric_value),
                latest_timestamp=latest_metric.timestamp
            ))

    return summary_list

@router.get("/trends")
async def get_metrics_trends(
    metric_name: str = Query(..., description="Name of the metric to get trends for"),
    days: int = Query(7, ge=1, le=90, description="Number of days to include"),
    interval_hours: int = Query(1, ge=1, le=24, description="Aggregation interval in hours"),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Get time-series trend data for a specific metric.

    Returns aggregated metric values over time intervals for charting.
    Useful for creating trend charts and analyzing metric patterns.
    """
    # Calculate date range
    end_date = datetime.utcnow()
    start_date = end_date - timedelta(days=days)

    # PostgreSQL-specific query for time series aggregation
    query = select(
        func.date_trunc('hour', Metric.timestamp).label('hour'),
        func.avg(Metric.metric_value).label('avg_value'),
        func.count(Metric.id).label('count')
    ).where(
        and_(
            Metric.user_id == current_user.id,
            Metric.metric_name == metric_name,
            Metric.timestamp >= start_date,
            Metric.timestamp <= end_date
        )
    ).group_by(
        func.date_trunc('hour', Metric.timestamp)
    ).order_by(
        func.date_trunc('hour', Metric.timestamp)
    )

    result = await db.execute(query)
    trends = result.all()

    # Format response
    trend_data = []
    for trend in trends:
        trend_data.append({
            "timestamp": trend.hour,
            "value": float(trend.avg_value),
            "count": trend.count
        })

    return {
        "metric_name": metric_name,
        "start_date": start_date,
        "end_date": end_date,
        "interval_hours": interval_hours,
        "data_points": len(trend_data),
        "trends": trend_data
    }

@router.get("/{metric_id}", response_model=MetricResponse)
async def get_metric(
    metric_id: UUID,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Get a specific metric by ID.

    Returns detailed information about a single metric entry.
    Only the owner of the metric can access it.
    """
    query = select(Metric).where(
        and_(
            Metric.id == metric_id,
            Metric.user_id == current_user.id
        )
    )

    result = await db.execute(query)
    metric = result.scalar_one_or_none()

    if not metric:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Metric not found"
        )

    return MetricResponse.model_validate(metric)

@router.put("/{metric_id}", response_model=MetricResponse)
async def update_metric(
    metric_id: UUID,
    metric_update: MetricUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Update a specific metric.

    Allows updating the metric value and metadata.
    Only the owner of the metric can update it.
    """
    query = select(Metric).where(
        and_(
            Metric.id == metric_id,
            Metric.user_id == current_user.id
        )
    )

    result = await db.execute(query)
    metric = result.scalar_one_or_none()

    if not metric:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Metric not found"
        )

    # Update fields if provided
    if metric_update.metric_value is not None:
        metric.metric_value = metric_update.metric_value

    if metric_update.metadata is not None:
        metric.metadata = metric_update.metadata

    await db.commit()
    await db.refresh(metric)

    return MetricResponse.model_validate(metric)

@router.delete("/{metric_id}")
async def delete_metric(
    metric_id: UUID,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Delete a specific metric.

    Permanently removes a metric entry from the database.
    Only the owner of the metric can delete it.
    """
    query = select(Metric).where(
        and_(
            Metric.id == metric_id,
            Metric.user_id == current_user.id
        )
    )

    result = await db.execute(query)
    metric = result.scalar_one_or_none()

    if not metric:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Metric not found"
        )

    await db.delete(metric)
    await db.commit()

    return {"message": "Metric deleted successfully"}

@router.get("/names/list")
async def list_metric_names(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Get list of unique metric names for the user.

    Returns all unique metric names that the user has created,
    useful for filtering and UI dropdowns.
    """
    query = select(Metric.metric_name).where(
        Metric.user_id == current_user.id
    ).distinct()

    result = await db.execute(query)
    metric_names = result.scalars().all()

    return {
        "metric_names": metric_names,
        "count": len(metric_names)
    }