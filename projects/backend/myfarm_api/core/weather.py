"""Weather service (Open-Meteo, no API key) with location-grid caching."""

import logging
from datetime import UTC, datetime, timedelta
from decimal import Decimal
from typing import Any

import httpx

OPEN_METEO_URL = "https://api.open-meteo.com/v1/forecast"
CURRENT_FIELDS = (
    "temperature_2m,apparent_temperature,relative_humidity_2m,surface_pressure,"
    "weather_code,is_day,precipitation,wind_speed_10m,wind_direction_10m"
)
DAILY_FIELDS = (
    "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,"
    "precipitation_sum,uv_index_max,sunrise,sunset"
)
TIMEOUT_SECONDS = 10.0
FORECAST_DAYS = 7

# WMO weather codes -> (condition id, word, icon prefix). The id and icon follow the
# OpenWeather scheme the app and the assistant already read.
_CONDITIONS: tuple[tuple[tuple[int, ...], int, str, str], ...] = (
    ((0,), 800, "Clear", "01"),
    ((1, 2), 801, "Partly cloudy", "02"),
    ((3,), 804, "Clouds", "04"),
    ((45, 48), 741, "Mist", "50"),
    ((51, 52, 53, 54, 55, 56, 57), 300, "Drizzle", "09"),
    ((61, 62, 63, 64, 65, 66, 67, 80, 81, 82), 500, "Rain", "10"),
    ((71, 72, 73, 74, 75, 76, 77, 85, 86), 600, "Snow", "13"),
    ((95, 96, 97, 98, 99), 200, "Thunderstorm", "11"),
)

logger = logging.getLogger(__name__)

# In-memory cache: key = rounded_lat:rounded_lng, value = (weather, timestamp)
_weather_cache: dict[str, tuple[dict[str, Any], datetime]] = {}
CACHE_TTL_MINUTES = 30


def round_coordinates(
    lat: Decimal | float, lng: Decimal | float, precision: int = 1
) -> tuple[float, float]:
    """Round coordinates to nearest grid cell (default 1 degree)."""
    rounded_lat = round(float(lat), precision)
    rounded_lng = round(float(lng), precision)
    return (rounded_lat, rounded_lng)


def get_cache_key(lat: float, lng: float) -> str:
    """Generate cache key from rounded coordinates."""
    return f"{lat}:{lng}"


async def get_weather(
    lat: Decimal | float, lng: Decimal | float
) -> dict[str, Any]:
    """Get weather for coordinates with caching and fallback.

    Live API, then fresh or stale cache, then sample data. Returns a dict with 'data'
    (current conditions), 'forecast' (up to 7 days), 'source' ('live'|'cached'|'mock')
    and timestamps.
    """
    rounded_lat, rounded_lng = round_coordinates(lat, lng)
    cache_key = get_cache_key(rounded_lat, rounded_lng)

    if cache_key in _weather_cache:
        cached, cached_time = _weather_cache[cache_key]
        if datetime.now() - cached_time < timedelta(minutes=CACHE_TTL_MINUTES):
            return {**cached, "source": "cached", "cached_at": cached_time.isoformat()}

    try:
        weather = await _fetch_from_api(rounded_lat, rounded_lng)
        _weather_cache[cache_key] = (weather, datetime.now())
        return {**weather, "source": "live", "fetched_at": datetime.now().isoformat()}
    except Exception as e:
        logger.warning("Open-Meteo request failed: %r", e)

    if cache_key in _weather_cache:
        cached, cached_time = _weather_cache[cache_key]
        return {
            **cached,
            "source": "cached",
            "cached_at": cached_time.isoformat(),
            "warning": "Using stale cache",
        }

    return {
        "data": _get_mock_weather(rounded_lat, rounded_lng),
        "forecast": [],
        "source": "mock",
    }


async def _fetch_from_api(lat: float, lng: float) -> dict[str, Any]:
    """Fetch current weather and the daily forecast from Open-Meteo in one call."""
    async with httpx.AsyncClient(timeout=TIMEOUT_SECONDS) as client:
        response = await client.get(
            OPEN_METEO_URL,
            params={
                "latitude": lat,
                "longitude": lng,
                "current": CURRENT_FIELDS,
                "daily": DAILY_FIELDS,
                "wind_speed_unit": "ms",
                "timezone": "auto",
                "forecast_days": FORECAST_DAYS,
                "timeformat": "unixtime",
            },
        )
        response.raise_for_status()
        return map_open_meteo(response.json())


def _condition(code: int | None, is_day: bool = True) -> dict[str, Any]:
    """The app's condition for a WMO code; an unknown code reads as cloudy."""
    condition_id, word, icon = 803, "Clouds", "03"
    for codes, known_id, known_word, known_icon in _CONDITIONS:
        if code in codes:
            condition_id, word, icon = known_id, known_word, known_icon
            break
    return {
        "id": condition_id,
        "main": word,
        "description": word.lower(),
        "icon": f"{icon}{'d' if is_day else 'n'}",
    }


def map_open_meteo(payload: dict[str, Any]) -> dict[str, Any]:
    """Map Open-Meteo's answer to the current-conditions shape plus a forecast list."""
    current = payload["current"]
    daily = payload["daily"]
    offset = payload.get("utc_offset_seconds", 0)

    forecast = []
    for i, start in enumerate(daily["time"][:FORECAST_DAYS]):
        if daily["temperature_2m_max"][i] is None or daily["temperature_2m_min"][i] is None:
            continue
        condition = _condition(daily["weather_code"][i])
        forecast.append(
            {
                "date": datetime.fromtimestamp(start + offset, UTC).date().isoformat(),
                "temp_max": daily["temperature_2m_max"][i],
                "temp_min": daily["temperature_2m_min"][i],
                "condition": condition["main"],
                "icon": condition["icon"],
                "rain_chance": daily["precipitation_probability_max"][i],
                "rainfall_mm": daily["precipitation_sum"][i],
                "uv_index": daily["uv_index_max"][i],
                "sunrise": daily["sunrise"][i],
                "sunset": daily["sunset"][i],
            }
        )

    data: dict[str, Any] = {
        "weather": [_condition(current.get("weather_code"), bool(current.get("is_day", 1)))],
        "main": {
            "temp": current["temperature_2m"],
            "feels_like": current["apparent_temperature"],
            "humidity": current["relative_humidity_2m"],
            "pressure": current["surface_pressure"],
        },
        "wind": {"speed": current["wind_speed_10m"], "deg": current["wind_direction_10m"]},
        "dt": current["time"],
        "sys": {},
        "timezone": offset,
    }
    if current.get("precipitation"):
        data["rain"] = {"1h": current["precipitation"]}
    if forecast:
        data["main"]["temp_max"] = forecast[0]["temp_max"]
        data["main"]["temp_min"] = forecast[0]["temp_min"]
        data["sys"] = {"sunrise": forecast[0]["sunrise"], "sunset": forecast[0]["sunset"]}
    return {"data": data, "forecast": forecast}


def _get_mock_weather(lat: float, lng: float) -> dict[str, Any]:
    """Return mock weather data for development/fallback."""
    return {
        "coord": {"lon": lng, "lat": lat},
        "weather": [
            {
                "id": 801,
                "main": "Clouds",
                "description": "few clouds",
                "icon": "02d",
            }
        ],
        "main": {
            "temp": 28.5,
            "feels_like": 29.2,
            "temp_min": 26.0,
            "temp_max": 30.0,
            "pressure": 1013,
            "humidity": 65,
        },
        "visibility": 10000,
        "wind": {"speed": 4.5, "deg": 230},
        "clouds": {"all": 25},
        "dt": int(datetime.now().timestamp()),
        "sys": {
            "country": "IN",
            "sunrise": int(datetime.now().timestamp()) - 14400,
            "sunset": int(datetime.now().timestamp()) + 14400,
        },
        "timezone": 19800,
        "id": 0,
        "name": "Demo Location",
        "cod": 200,
    }
