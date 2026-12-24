"""Pydantic schemas for weather endpoints."""

from typing import Any

from pydantic import BaseModel


class ForecastDay(BaseModel):
    """One day of the forecast, in the location's own time zone."""

    date: str  # YYYY-MM-DD
    temp_max: float
    temp_min: float
    condition: str
    icon: str
    rain_chance: int | None = None  # percent
    rainfall_mm: float | None = None
    uv_index: float | None = None
    sunrise: int | None = None  # unix seconds
    sunset: int | None = None


class WeatherResponse(BaseModel):
    """Weather data response."""

    data: dict[str, Any]  # current conditions, OpenWeather-style keys
    forecast: list[ForecastDay] = []
    source: str  # 'live', 'cached', 'mock', 'error'
    fetched_at: str | None = None
    cached_at: str | None = None
    warning: str | None = None
