"""Open-Meteo weather: request, mapping, cache and fallback."""

from datetime import datetime, timedelta
from typing import Any
from unittest.mock import AsyncMock, patch

import httpx
import pytest

from myfarm_api.core import assistant_queries, weather

# 2026-07-01 00:00 in Asia/Kolkata (UTC+05:30).
OFFSET = 19800
DAY0 = 1782844200


def open_meteo_payload() -> dict[str, Any]:
    days = [DAY0 + i * 86400 for i in range(7)]
    return {
        "utc_offset_seconds": OFFSET,
        "current": {
            "time": DAY0 + 3600,
            "temperature_2m": 27.4,
            "apparent_temperature": 30.1,
            "relative_humidity_2m": 80,
            "surface_pressure": 1002.0,
            "weather_code": 0,
            "is_day": 0,
            "precipitation": 1.2,
            "wind_speed_10m": 3.0,
            "wind_direction_10m": 200,
        },
        "daily": {
            "time": days,
            "weather_code": [63, 3, 0, 95, 45, 53, 75],
            "temperature_2m_max": [30.0] * 7,
            "temperature_2m_min": [22.0] * 7,
            "precipitation_probability_max": [80, 10, 0, 90, 5, 40, 20],
            "precipitation_sum": [12.0, 0.0, 0.0, 20.0, 0.0, 1.0, 3.0],
            "uv_index_max": [7.0] * 7,
            "sunrise": [d + 21600 for d in days],
            "sunset": [d + 68400 for d in days],
        },
    }


@pytest.fixture(autouse=True)
def empty_cache() -> None:
    weather._weather_cache.clear()


@pytest.mark.parametrize(
    ("code", "word", "icon"),
    [
        (0, "Clear", "01d"),
        (2, "Partly cloudy", "02d"),
        (3, "Clouds", "04d"),
        (45, "Mist", "50d"),
        (53, "Drizzle", "09d"),
        (63, "Rain", "10d"),
        (75, "Snow", "13d"),
        (95, "Thunderstorm", "11d"),
        (1234, "Clouds", "03d"),
    ],
)
def test_wmo_codes_map_to_conditions(code: int, word: str, icon: str) -> None:
    condition = weather._condition(code)
    assert (condition["main"], condition["icon"]) == (word, icon)


def test_mapping_fills_current_conditions_and_seven_days() -> None:
    mapped = weather.map_open_meteo(open_meteo_payload())
    data, forecast = mapped["data"], mapped["forecast"]
    assert data["weather"][0]["icon"] == "01n"
    assert data["main"]["temp"] == 27.4
    assert data["rain"] == {"1h": 1.2}
    assert data["sys"] == {"sunrise": DAY0 + 21600, "sunset": DAY0 + 68400}
    assert [d["date"] for d in forecast][:2] == ["2026-07-01", "2026-07-02"]
    assert len(forecast) == 7
    assert forecast[0] == {
        "date": "2026-07-01",
        "temp_max": 30.0,
        "temp_min": 22.0,
        "condition": "Rain",
        "icon": "10d",
        "rain_chance": 80,
        "rainfall_mm": 12.0,
        "uv_index": 7.0,
        "sunrise": DAY0 + 21600,
        "sunset": DAY0 + 68400,
    }


@pytest.mark.asyncio
async def test_request_sends_only_the_rounded_location_and_no_key() -> None:
    seen: list[httpx.Request] = []

    def handler(request: httpx.Request) -> httpx.Response:
        seen.append(request)
        return httpx.Response(200, json=open_meteo_payload())

    client = httpx.AsyncClient(transport=httpx.MockTransport(handler))
    with patch("httpx.AsyncClient", return_value=client):
        result = await weather.get_weather(18.98712, 76.74356)

    assert result["source"] == "live"
    params = dict(seen[0].url.params)
    assert (params["latitude"], params["longitude"]) == ("19.0", "76.7")
    assert params["timezone"] == "auto"
    assert set(params) == {
        "latitude",
        "longitude",
        "current",
        "daily",
        "wind_speed_unit",
        "timezone",
        "forecast_days",
        "timeformat",
    }


@pytest.mark.asyncio
async def test_cache_stale_cache_and_mock() -> None:
    mapped = weather.map_open_meteo(open_meteo_payload())
    with patch.object(weather, "_fetch_from_api", AsyncMock(return_value=mapped)):
        await weather.get_weather(19.0, 76.7)
        assert (await weather.get_weather(19.0, 76.7))["source"] == "cached"

    down = AsyncMock(side_effect=httpx.ReadTimeout("slow"))
    with patch.object(weather, "_fetch_from_api", down):
        key = weather.get_cache_key(19.0, 76.7)
        old = datetime.now() - timedelta(hours=1)
        weather._weather_cache[key] = (mapped, old)
        stale = await weather.get_weather(19.0, 76.7)
        assert (stale["source"], stale["warning"]) == ("cached", "Using stale cache")
        assert len(stale["forecast"]) == 7

        mock = await weather.get_weather(10.0, 10.0)
        assert (mock["source"], mock["forecast"]) == ("mock", [])


def test_assistant_facts_carry_todays_rain_chance() -> None:
    mapped = weather.map_open_meteo(open_meteo_payload())
    facts = assistant_queries.weather_facts(mapped["data"], "live", mapped["forecast"])
    assert (facts["rain_chance_today_pct"], facts["rain_mm_today"]) == (80, 12.0)
