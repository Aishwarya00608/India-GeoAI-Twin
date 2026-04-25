"""Weather endpoints — current conditions and 15-day forecast."""
import math
import random
from datetime import datetime, timezone, timedelta
from typing import Optional

import httpx
from fastapi import APIRouter, HTTPException, Query

router = APIRouter()


KNOWN_CITIES = [
    {"name": "Bhubaneswar, Odisha", "lat": 20.2961, "lon": 85.8245},
    {"name": "Guwahati, Assam", "lat": 26.1445, "lon": 91.7362},
    {"name": "Visakhapatnam, Andhra Pradesh", "lat": 17.6868, "lon": 83.2185},
    {"name": "Thiruvananthapuram, Kerala", "lat": 8.5241, "lon": 76.9366},
    {"name": "Mumbai, Maharashtra", "lat": 19.0760, "lon": 72.8777},
    {"name": "Puri, Odisha", "lat": 19.8135, "lon": 85.8312},
    {"name": "Dibrugarh, Assam", "lat": 27.4728, "lon": 94.9120},
    {"name": "Vijayawada, Andhra Pradesh", "lat": 16.5062, "lon": 80.6480},
    {"name": "Kochi, Kerala", "lat": 9.9312, "lon": 76.2673},
    {"name": "Pune, Maharashtra", "lat": 18.5204, "lon": 73.8567},
]


def get_location_name(lat: float, lon: float) -> str:
    closest = KNOWN_CITIES[0]
    min_dist = float("inf")
    for city in KNOWN_CITIES:
        dist = math.sqrt((city["lat"] - lat) ** 2 + (city["lon"] - lon) ** 2)
        if dist < min_dist:
            min_dist = dist
            closest = city
    if min_dist < 2:
        return closest["name"]
    return f"Location ({lat:.2f}N, {lon:.2f}E)"


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


def generate_simulated_weather(lat: float, lon: float) -> dict:
    is_coastal = lon > 76 and (lat < 13 or lat > 19)
    base_temp = 25 + math.sin((lat - 8) * 0.3) * 8 + (-2 if is_coastal else 0)
    humidity = 60 + random.random() * 30 + (10 if is_coastal else 0)
    rainfall = random.random() * 15 + 5
    wind_speed = 3 + random.random() * 8 + (3 if is_coastal else 0)

    descriptions = [
        "Partly cloudy with chance of showers",
        "Heavy monsoon rainfall expected",
        "Hot and humid conditions",
        "Overcast skies with moderate rainfall",
        "Thunderstorms likely in evening",
    ]

    return {
        "temperature": round(base_temp, 1),
        "feelsLike": round(base_temp + humidity * 0.05, 1),
        "humidity": round(humidity, 1),
        "windSpeed": round(wind_speed, 1),
        "rainfall": round(rainfall, 1),
        "description": random.choice(descriptions),
        "lat": lat,
        "lon": lon,
        "timestamp": now_iso(),
    }


async def fetch_openweather_current(lat: float, lon: float, api_key: str) -> dict:
    url = (
        f"https://api.openweathermap.org/data/2.5/weather"
        f"?lat={lat}&lon={lon}&appid={api_key}&units=metric"
    )
    async with httpx.AsyncClient(timeout=10.0) as client:
        response = await client.get(url)
    if response.status_code != 200:
        raise RuntimeError(f"OpenWeather API error: {response.status_code}")
    data = response.json()
    rainfall = 0.0
    if isinstance(data.get("rain"), dict):
        rainfall = data["rain"].get("1h", 0.0)
    return {
        "temperature": data["main"]["temp"],
        "feelsLike": data["main"]["feels_like"],
        "humidity": data["main"]["humidity"],
        "windSpeed": data["wind"]["speed"],
        "rainfall": rainfall,
        "description": (data["weather"][0]["description"] if data.get("weather") else "Unknown"),
        "location": data.get("name"),
        "lat": lat,
        "lon": lon,
        "timestamp": now_iso(),
    }


def generate_forecast_days(lat: float, lon: float) -> list:
    is_coastal = lon > 76 and (lat < 13 or lat > 19)
    base_temp = 25 + math.sin((lat - 8) * 0.3) * 8
    descriptions = [
        "Partly cloudy with showers",
        "Heavy rainfall",
        "Hot and humid",
        "Thunderstorms",
        "Overcast",
        "Moderate rain",
        "Clear with haze",
    ]
    days = []
    for i in range(15):
        date_str = (datetime.now(timezone.utc) + timedelta(days=i)).strftime("%Y-%m-%d")
        variance = (random.random() - 0.5) * 4
        temp_max = round(base_temp + variance + 3, 1)
        temp_min = round(base_temp + variance - 4, 1)
        rainfall = round(random.random() * 25 + (5 if is_coastal else 0), 1)
        humidity = round(60 + random.random() * 25, 1)
        wind_speed = round(3 + random.random() * 8, 1)
        if temp_max > 42:
            risk_level = "high"
        elif rainfall > 20 or temp_max > 38:
            risk_level = "medium"
        else:
            risk_level = "low"
        days.append({
            "date": date_str,
            "tempMax": temp_max,
            "tempMin": temp_min,
            "humidity": humidity,
            "rainfall": rainfall,
            "windSpeed": wind_speed,
            "description": descriptions[i % len(descriptions)],
            "riskLevel": risk_level,
        })
    return days


async def fetch_openweather_forecast(lat: float, lon: float, api_key: str) -> list:
    url = (
        f"https://api.openweathermap.org/data/2.5/forecast"
        f"?lat={lat}&lon={lon}&appid={api_key}&units=metric"
    )
    async with httpx.AsyncClient(timeout=10.0) as client:
        response = await client.get(url)
    if response.status_code != 200:
        raise RuntimeError(f"OpenWeather forecast error: {response.status_code}")
    data = response.json()
    by_day: dict = {}
    for item in data.get("list", []):
        date = item["dt_txt"].split(" ")[0]
        by_day.setdefault(date, []).append(item)

    days = []
    for date, items in list(by_day.items())[:15]:
        temps = [i["main"]["temp"] for i in items]
        rain = sum((i.get("rain", {}) or {}).get("3h", 0) for i in items)
        humidity = sum(i["main"]["humidity"] for i in items) / len(items)
        wind = sum(i["wind"]["speed"] for i in items) / len(items)
        temp_max = max(temps)
        temp_min = min(temps)
        if temp_max > 42:
            risk_level = "high"
        elif rain > 20 or temp_max > 38:
            risk_level = "medium"
        else:
            risk_level = "low"
        days.append({
            "date": date,
            "tempMax": round(temp_max, 1),
            "tempMin": round(temp_min, 1),
            "humidity": round(humidity, 1),
            "rainfall": round(rain, 1),
            "windSpeed": round(wind, 1),
            "description": items[0]["weather"][0]["description"] if items[0].get("weather") else "Variable",
            "riskLevel": risk_level,
        })
    return days


@router.get("/weather/current")
async def get_current_weather(
    lat: float = Query(...),
    lon: float = Query(...),
    apiKey: Optional[str] = Query(None),
):
    location = get_location_name(lat, lon)
    try:
        if apiKey and len(apiKey) > 10:
            try:
                weather = await fetch_openweather_current(lat, lon, apiKey)
                weather["location"] = weather.get("location") or location
                weather["source"] = "openweather"
                return weather
            except Exception:
                pass
        weather = generate_simulated_weather(lat, lon)
        weather["location"] = location
        weather["source"] = "simulated"
        return weather
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch weather: {e}")


@router.get("/weather/forecast")
async def get_weather_forecast(
    lat: float = Query(...),
    lon: float = Query(...),
    apiKey: Optional[str] = Query(None),
):
    location = get_location_name(lat, lon)
    source = "simulated"
    days = None
    try:
        if apiKey and len(apiKey) > 10:
            try:
                days = await fetch_openweather_forecast(lat, lon, apiKey)
                source = "openweather"
            except Exception:
                days = None
        if days is None:
            days = generate_forecast_days(lat, lon)
        return {
            "location": location,
            "lat": lat,
            "lon": lon,
            "days": days,
            "source": source,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch forecast: {e}")
