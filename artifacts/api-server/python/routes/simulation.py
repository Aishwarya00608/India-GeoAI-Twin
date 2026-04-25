"""What-if scenario simulator — adjust rainfall and temperature, re-score risk."""
from datetime import datetime, timezone

from fastapi import APIRouter
from pydantic import BaseModel

from .risk import assess_climate_risk

router = APIRouter()


class BaseWeather(BaseModel):
    temperature: float
    feelsLike: float
    humidity: float
    windSpeed: float
    rainfall: float
    description: str
    location: str | None = None
    lat: float | None = None
    lon: float | None = None
    timestamp: str | None = None
    source: str | None = None


class RunSimulationBody(BaseModel):
    baseWeather: BaseWeather
    rainfallChange: float
    temperatureChange: float
    lat: float
    lon: float


@router.post("/simulation/run")
async def run_simulation(body: RunSimulationBody):
    bw = body.baseWeather
    original_risk = assess_climate_risk(
        temperature=bw.temperature,
        humidity=bw.humidity,
        rainfall=bw.rainfall,
        wind_speed=bw.windSpeed,
        lat=body.lat,
        lon=body.lon,
    )

    modified_rainfall = bw.rainfall * (1 + body.rainfallChange / 100)
    modified_temperature = bw.temperature + body.temperatureChange
    modified_humidity = min(100, bw.humidity + body.rainfallChange * 0.2)

    modified_weather = {
        **bw.model_dump(exclude_none=True),
        "temperature": round(modified_temperature, 1),
        "feelsLike": round(modified_temperature + modified_humidity * 0.05, 1),
        "rainfall": round(modified_rainfall, 1),
        "humidity": round(modified_humidity, 1),
        "timestamp": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        "source": "simulated",
    }

    simulated_risk = assess_climate_risk(
        temperature=modified_temperature,
        humidity=modified_humidity,
        rainfall=modified_rainfall,
        wind_speed=bw.windSpeed,
        lat=body.lat,
        lon=body.lon,
    )

    flood_zone_expansion = (
        round(body.rainfallChange * 0.8 + (15 if modified_humidity > 80 else 0), 1)
        if body.rainfallChange > 0
        else 0
    )

    affected_areas: list[str] = []
    if flood_zone_expansion > 30:
        affected_areas += [
            "Coastal low-lying agricultural areas",
            "River delta regions",
            "Urban flood-prone zones",
        ]
    elif flood_zone_expansion > 15:
        affected_areas += ["Riverside settlements", "Low-elevation croplands"]
    elif flood_zone_expansion > 0:
        affected_areas += ["Isolated low-lying pockets"]

    if modified_temperature > 42:
        affected_areas += [
            "Dense urban heat islands",
            "Informal settlements without cooling",
        ]

    insights: list[str] = []
    if body.rainfallChange > 0:
        insights.append(
            f"A {body.rainfallChange}% increase in rainfall expands flood zones by ~{flood_zone_expansion}%"
        )
        if modified_rainfall > 30:
            insights.append(
                "Rainfall exceeds safe threshold — activation of flood early warning systems recommended"
            )
    elif body.rainfallChange < 0:
        insights.append(
            f"A {abs(body.rainfallChange)}% reduction in rainfall increases drought risk significantly"
        )

    if body.temperatureChange > 0:
        insights.append(
            f"+{body.temperatureChange}°C rise increases heatwave severity from "
            f"{original_risk['heatwaveRisk']} to {simulated_risk['heatwaveRisk']}"
        )
        if modified_temperature > 40:
            insights.append(
                "Heat index crosses critical threshold — agricultural losses expected to increase 30-40%"
            )

    if simulated_risk["riskScore"] > original_risk["riskScore"] + 20:
        delta = simulated_risk["riskScore"] - original_risk["riskScore"]
        insights.append(
            f"Overall risk increases from {original_risk['riskScore']} to {simulated_risk['riskScore']} — "
            f"a {delta:.0f} point escalation"
        )

    if not insights:
        insights.append("Scenario changes have minimal impact on overall risk profile")

    parts = []
    if body.rainfallChange != 0:
        sign = "+" if body.rainfallChange > 0 else ""
        parts.append(f"rainfall {sign}{body.rainfallChange}%")
    if body.temperatureChange != 0:
        sign = "+" if body.temperatureChange > 0 else ""
        parts.append(f"temperature {sign}{body.temperatureChange}°C")
    scenario = (
        f"Scenario: {', '.join(parts)}" if parts else "Baseline scenario — no changes applied"
    )

    return {
        "scenario": scenario,
        "modifiedWeather": modified_weather,
        "originalRisk": original_risk,
        "simulatedRisk": simulated_risk,
        "floodZoneExpansion": flood_zone_expansion,
        "affectedAreas": affected_areas if affected_areas else ["No additional areas affected"],
        "insights": insights,
    }
