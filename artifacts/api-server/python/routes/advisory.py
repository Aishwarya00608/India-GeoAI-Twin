"""Mode-aware advisory generation for farmers & city residents."""
from typing import Literal, Optional

from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()


class WeatherSnapshot(BaseModel):
    temperature: float
    humidity: float
    rainfall: float
    windSpeed: float


class RiskSnapshot(BaseModel):
    overallRisk: str
    heatwaveRisk: str
    floodRisk: str
    cycloneRisk: str
    droughtRisk: str


class GetAdvisoryBody(BaseModel):
    mode: Literal["farmer", "city"]
    riskData: RiskSnapshot
    weatherData: WeatherSnapshot
    location: Optional[str] = None


@router.post("/advisory/get")
async def get_advisory(body: GetAdvisoryBody):
    advisories: list[dict] = []
    w = body.weatherData
    r = body.riskData

    if body.mode == "farmer":
        if w.temperature > 40:
            advisories.append({
                "type": "alert",
                "title": "Extreme Heat - Halt Outdoor Work",
                "message": (
                    f"Temperature at {w.temperature}°C is critically high. Suspend all field "
                    "activities between 11 AM and 4 PM. Provide shade and water for livestock every 2 hours."
                ),
                "priority": "urgent",
            })
        if w.rainfall > 25:
            advisories.append({
                "type": "warning",
                "title": "Delay Sowing Operations",
                "message": (
                    f"Heavy rainfall ({w.rainfall}mm) makes soil conditions unsuitable for sowing. "
                    "Delay sowing of paddy, soybean, and groundnut by 5-7 days. "
                    "Ensure field drainage channels are clear."
                ),
                "priority": "high",
            })
        if r.floodRisk in ("high", "critical"):
            advisories.append({
                "type": "alert",
                "title": "Flood Risk - Protect Crops",
                "message": (
                    "Flood risk is high. Harvest any ready crops immediately. "
                    "Elevate grain storage above potential flood levels. Move livestock to higher ground."
                ),
                "priority": "urgent",
            })
        if r.droughtRisk in ("high", "critical"):
            advisories.append({
                "type": "recommendation",
                "title": "Start Supplemental Irrigation",
                "message": (
                    f"Low rainfall ({w.rainfall}mm) with humidity at {w.humidity}%. "
                    "Activate drip irrigation for kharif crops. Apply mulching to retain soil moisture. "
                    "Consider shifting to drought-tolerant varieties."
                ),
                "priority": "high",
            })
        elif w.humidity > 75 and w.rainfall > 10:
            advisories.append({
                "type": "info",
                "title": "Irrigation Not Required Today",
                "message": (
                    f"Adequate rainfall ({w.rainfall}mm) and high humidity ({w.humidity}%) — "
                    "skip irrigation today. Monitor for waterlogging in low-lying fields."
                ),
                "priority": "low",
            })
        if w.humidity > 85 and w.temperature > 28:
            advisories.append({
                "type": "warning",
                "title": "Disease Alert - Monitor Crops",
                "message": (
                    "High humidity combined with warm temperatures creates ideal conditions for fungal "
                    "diseases (blast, blight). Apply preventive fungicide spray on paddy and vegetable crops."
                ),
                "priority": "medium",
            })
        if r.cycloneRisk in ("high", "critical"):
            advisories.append({
                "type": "alert",
                "title": "Cyclone Warning - Secure Farm Assets",
                "message": (
                    "Cyclone conditions detected. Secure all farm equipment, greenhouse structures. "
                    "Harvest any standing crops that are ready. Do not venture to open fields."
                ),
                "priority": "urgent",
            })
        if not advisories:
            advisories.append({
                "type": "info",
                "title": "Conditions Favorable for Farming",
                "message": (
                    "Weather conditions are within acceptable range. Continue routine field operations. "
                    "Monitor forecasts for next 72 hours before major decisions."
                ),
                "priority": "low",
            })
    else:
        if r.heatwaveRisk in ("high", "critical"):
            advisories.append({
                "type": "alert",
                "title": "Heatwave Alert - Public Health Emergency",
                "message": (
                    f"Temperature at {w.temperature}°C. Avoid outdoor exposure between 11 AM and 5 PM. "
                    "Open cooling centers in public buildings. Check on elderly, children, and outdoor workers."
                ),
                "priority": "urgent",
            })
        if r.floodRisk in ("high", "critical"):
            advisories.append({
                "type": "alert",
                "title": "Flood Warning - Evacuate Low-Lying Areas",
                "message": (
                    f"Severe flood risk due to heavy rainfall ({w.rainfall}mm) and high humidity ({w.humidity}%). "
                    "Residents in flood-prone zones should move to higher ground. Follow NDRF evacuation instructions."
                ),
                "priority": "urgent",
            })
        if r.cycloneRisk in ("high", "critical"):
            advisories.append({
                "type": "alert",
                "title": "Cyclone Alert - Shelter in Place",
                "message": (
                    f"Wind speeds at {w.windSpeed} m/s with escalating conditions. "
                    "Do not leave shelter until all-clear issued by authorities. "
                    "Secure loose objects, stock emergency supplies."
                ),
                "priority": "urgent",
            })
        if w.temperature > 38 and r.heatwaveRisk not in ("high", "critical"):
            advisories.append({
                "type": "warning",
                "title": "Heat Advisory - Take Precautions",
                "message": (
                    "Elevated temperatures expected. Drink water regularly even if not thirsty. "
                    "Wear light clothing. Construction sites and outdoor work must provide breaks every 30 minutes."
                ),
                "priority": "high",
            })
        if w.windSpeed > 15:
            advisories.append({
                "type": "warning",
                "title": "Strong Wind Advisory",
                "message": (
                    f"Wind speeds reaching {w.windSpeed} m/s. Avoid coastal and open areas. "
                    "Secure outdoor advertising boards and construction material. Check road conditions before travel."
                ),
                "priority": "medium",
            })
        if w.humidity > 80 and w.rainfall > 15:
            advisories.append({
                "type": "info",
                "title": "Waterlogging Expected on Roads",
                "message": (
                    "Heavy rainfall and high humidity may cause waterlogging. "
                    "Avoid low-lying roads and underpasses. Allow extra travel time. "
                    "Report waterlogging to municipal authorities."
                ),
                "priority": "medium",
            })
        if not advisories:
            advisories.append({
                "type": "info",
                "title": "Normal Weather Conditions",
                "message": (
                    f"Current conditions in {body.location or 'your area'} are within normal parameters. "
                    "No active alerts. Stay updated with local IMD bulletins."
                ),
                "priority": "low",
            })

    urgent = sum(1 for a in advisories if a["priority"] == "urgent")
    high = sum(1 for a in advisories if a["priority"] == "high")
    if urgent > 0:
        summary = f"{urgent} URGENT alert{'s' if urgent > 1 else ''} active. Immediate action required."
    elif high > 0:
        summary = f"{high} high-priority advisory issued. Review and take necessary precautions."
    else:
        summary = f"Conditions manageable. {len(advisories)} routine advisory issued."

    return {"mode": body.mode, "advisories": advisories, "summary": summary}
