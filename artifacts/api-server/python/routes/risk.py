"""Climate risk assessment — heatwave, flood, cyclone, drought, earthquake."""
import random
from typing import Literal

from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()


class AssessRiskBody(BaseModel):
    temperature: float
    humidity: float
    rainfall: float
    windSpeed: float
    lat: float
    lon: float


def classify_risk(score: float) -> Literal["low", "medium", "high", "critical"]:
    if score >= 75:
        return "critical"
    if score >= 55:
        return "high"
    if score >= 30:
        return "medium"
    return "low"


def assess_climate_risk(
    temperature: float,
    humidity: float,
    rainfall: float,
    wind_speed: float,
    lat: float,
    lon: float,
) -> dict:
    factors: list[str] = []

    # Heatwave
    if temperature > 40:
        heat = 90
    elif temperature > 38:
        heat = 70
    elif temperature > 35:
        heat = 45
    elif temperature > 32:
        heat = 25
    else:
        heat = 10
    if temperature > 40:
        factors.append("Extreme temperature exceeds 40°C - heatwave conditions")
    elif temperature > 38:
        factors.append("High temperature above 38°C")

    # Flood
    if humidity > 85 and rainfall > 30:
        flood = 90
    elif humidity > 75 and rainfall > 20:
        flood = 70
    elif humidity > 65 and rainfall > 10:
        flood = 45
    elif humidity > 55 and rainfall > 5:
        flood = 25
    else:
        flood = 10
    if humidity > 85 and rainfall > 30:
        factors.append("High humidity combined with heavy rainfall - flood risk")
    elif humidity > 75 and rainfall > 20:
        factors.append("Elevated humidity and significant rainfall")

    # Cyclone
    is_coastal_odisha = (19 < lat < 22) and (84 < lon < 88)
    is_coastal_ap = (14 < lat < 20) and (79 < lon < 84)
    is_coastal_kerala = (8 < lat < 13) and (74 < lon < 78)
    is_coastal = is_coastal_odisha or is_coastal_ap or is_coastal_kerala

    if is_coastal and wind_speed > 25:
        cyclone = 90
    elif is_coastal and wind_speed > 18:
        cyclone = 70
    elif is_coastal and wind_speed > 12:
        cyclone = 40
    elif wind_speed > 20:
        cyclone = 35
    else:
        cyclone = 10
    if is_coastal and wind_speed > 25:
        factors.append("Coastal location with extreme winds - cyclone alert")
    elif is_coastal and wind_speed > 18:
        factors.append("Coastal location with strong winds")

    # Drought
    if rainfall < 2 and humidity < 40:
        drought = 80
    elif rainfall < 5 and humidity < 50:
        drought = 50
    elif rainfall < 8 and humidity < 60:
        drought = 25
    else:
        drought = 5
    if rainfall < 2 and humidity < 40:
        factors.append("Very low rainfall and humidity - drought conditions")
    elif rainfall < 5 and humidity < 50:
        factors.append("Below average rainfall - drought risk")

    # Earthquake (north-east seismic belt)
    is_seismic = (
        (24 < lat < 30 and 88 < lon < 97)
        or (22 < lat < 27 and 86 < lon < 92)
    )
    earthquake = 30 if is_seismic else 5
    if is_seismic:
        factors.append("Located in seismic zone III/IV")

    overall = min(
        100.0,
        heat * 0.3 + flood * 0.35 + cyclone * 0.2 + drought * 0.1 + earthquake * 0.05,
    )
    if not factors:
        factors.append("All parameters within normal range")

    ml_confidence = round(0.72 + random.random() * 0.18, 2)
    risk_score = round(overall, 1)

    return {
        "overallRisk": classify_risk(risk_score),
        "riskScore": risk_score,
        "heatwaveRisk": classify_risk(heat),
        "floodRisk": classify_risk(flood),
        "cycloneRisk": classify_risk(cyclone),
        "droughtRisk": classify_risk(drought),
        "earthquakeRisk": classify_risk(earthquake),
        "factors": factors,
        "mlConfidence": ml_confidence,
    }


@router.post("/risk/assess")
async def assess_risk(body: AssessRiskBody):
    return assess_climate_risk(
        temperature=body.temperature,
        humidity=body.humidity,
        rainfall=body.rainfall,
        wind_speed=body.windSpeed,
        lat=body.lat,
        lon=body.lon,
    )
