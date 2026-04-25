"""High-risk states & districts — 50 districts across 5 Indian states."""
from datetime import datetime, timezone

from fastapi import APIRouter

router = APIRouter()


HIGH_RISK_STATES = [
    {
        "name": "Odisha",
        "districts": [
            {"name": "Puri", "lat": 19.8135, "lon": 85.8312, "temp": 36.5, "hum": 82, "rain": 28.5, "wind": 18.5, "primary": "Cyclone"},
            {"name": "Kendrapara", "lat": 20.5005, "lon": 86.4213, "temp": 35.2, "hum": 85, "rain": 32.1, "wind": 16.2, "primary": "Flood"},
            {"name": "Jagatsinghpur", "lat": 20.2634, "lon": 86.1745, "temp": 34.8, "hum": 83, "rain": 26.4, "wind": 15.8, "primary": "Cyclone"},
            {"name": "Bhadrak", "lat": 21.0583, "lon": 86.4913, "temp": 36.1, "hum": 80, "rain": 24.8, "wind": 14.5, "primary": "Flood"},
            {"name": "Balasore", "lat": 21.4924, "lon": 86.9362, "temp": 35.5, "hum": 81, "rain": 22.3, "wind": 19.2, "primary": "Cyclone"},
            {"name": "Cuttack", "lat": 20.4625, "lon": 85.8828, "temp": 38.2, "hum": 75, "rain": 18.6, "wind": 11.4, "primary": "Heatwave"},
            {"name": "Bhubaneswar", "lat": 20.2961, "lon": 85.8245, "temp": 39.5, "hum": 72, "rain": 14.2, "wind": 10.8, "primary": "Heatwave"},
            {"name": "Ganjam", "lat": 19.3869, "lon": 84.7757, "temp": 37.8, "hum": 78, "rain": 20.5, "wind": 14.6, "primary": "Cyclone"},
            {"name": "Mayurbhanj", "lat": 21.9474, "lon": 86.7430, "temp": 33.2, "hum": 76, "rain": 16.8, "wind": 9.2, "primary": "Flood"},
            {"name": "Sambalpur", "lat": 21.4669, "lon": 83.9812, "temp": 41.5, "hum": 58, "rain": 8.2, "wind": 7.5, "primary": "Heatwave"},
        ],
    },
    {
        "name": "Assam",
        "districts": [
            {"name": "Dhemaji", "lat": 27.4728, "lon": 94.5674, "temp": 32.5, "hum": 88, "rain": 42.5, "wind": 12.2, "primary": "Flood"},
            {"name": "Lakhimpur", "lat": 27.2339, "lon": 94.1013, "temp": 31.8, "hum": 86, "rain": 38.6, "wind": 11.5, "primary": "Flood"},
            {"name": "Dibrugarh", "lat": 27.4728, "lon": 94.9120, "temp": 33.2, "hum": 84, "rain": 36.2, "wind": 13.1, "primary": "Flood"},
            {"name": "Jorhat", "lat": 26.7465, "lon": 94.2026, "temp": 32.8, "hum": 82, "rain": 31.5, "wind": 10.8, "primary": "Flood"},
            {"name": "Sivasagar", "lat": 26.9883, "lon": 94.6378, "temp": 31.5, "hum": 85, "rain": 34.8, "wind": 11.2, "primary": "Flood"},
            {"name": "Goalpara", "lat": 26.1748, "lon": 90.6246, "temp": 34.2, "hum": 79, "rain": 25.4, "wind": 9.8, "primary": "Flood"},
            {"name": "Barpeta", "lat": 26.3215, "lon": 91.0046, "temp": 33.8, "hum": 81, "rain": 28.7, "wind": 10.4, "primary": "Flood"},
            {"name": "Kamrup", "lat": 26.1445, "lon": 91.7362, "temp": 34.5, "hum": 78, "rain": 22.3, "wind": 9.2, "primary": "Flood"},
            {"name": "Nagaon", "lat": 26.3459, "lon": 92.6836, "temp": 33.5, "hum": 83, "rain": 30.2, "wind": 10.1, "primary": "Flood"},
            {"name": "Morigaon", "lat": 26.2457, "lon": 92.3386, "temp": 32.9, "hum": 84, "rain": 32.1, "wind": 9.8, "primary": "Flood"},
        ],
    },
    {
        "name": "Andhra Pradesh",
        "districts": [
            {"name": "Krishna", "lat": 16.5062, "lon": 80.6480, "temp": 38.5, "hum": 75, "rain": 18.5, "wind": 14.2, "primary": "Cyclone"},
            {"name": "Guntur", "lat": 16.2987, "lon": 80.4562, "temp": 40.2, "hum": 72, "rain": 12.4, "wind": 11.5, "primary": "Heatwave"},
            {"name": "East Godavari", "lat": 17.0005, "lon": 81.7935, "temp": 37.8, "hum": 78, "rain": 22.6, "wind": 15.8, "primary": "Cyclone"},
            {"name": "West Godavari", "lat": 16.9143, "lon": 81.3374, "temp": 37.2, "hum": 76, "rain": 19.8, "wind": 13.4, "primary": "Flood"},
            {"name": "Visakhapatnam", "lat": 17.6868, "lon": 83.2185, "temp": 36.5, "hum": 80, "rain": 24.5, "wind": 19.6, "primary": "Cyclone"},
            {"name": "Vizianagaram", "lat": 18.1066, "lon": 83.4205, "temp": 37.8, "hum": 76, "rain": 21.2, "wind": 16.4, "primary": "Cyclone"},
            {"name": "Srikakulam", "lat": 18.2949, "lon": 83.8935, "temp": 38.5, "hum": 78, "rain": 26.8, "wind": 18.2, "primary": "Cyclone"},
            {"name": "Kurnool", "lat": 15.8281, "lon": 78.0373, "temp": 42.5, "hum": 55, "rain": 6.2, "wind": 8.5, "primary": "Heatwave"},
            {"name": "Nellore", "lat": 14.4426, "lon": 79.9865, "temp": 39.8, "hum": 74, "rain": 16.5, "wind": 13.8, "primary": "Cyclone"},
            {"name": "Prakasam", "lat": 15.3408, "lon": 79.5736, "temp": 40.8, "hum": 65, "rain": 10.8, "wind": 10.2, "primary": "Drought"},
        ],
    },
    {
        "name": "Kerala",
        "districts": [
            {"name": "Ernakulam", "lat": 9.9312, "lon": 76.2673, "temp": 32.5, "hum": 88, "rain": 35.5, "wind": 12.5, "primary": "Flood"},
            {"name": "Thrissur", "lat": 10.5276, "lon": 76.2144, "temp": 33.2, "hum": 86, "rain": 32.8, "wind": 11.2, "primary": "Flood"},
            {"name": "Palakkad", "lat": 10.7867, "lon": 76.6548, "temp": 38.5, "hum": 68, "rain": 15.2, "wind": 9.8, "primary": "Heatwave"},
            {"name": "Malappuram", "lat": 11.0510, "lon": 76.0711, "temp": 34.2, "hum": 84, "rain": 28.5, "wind": 10.5, "primary": "Flood"},
            {"name": "Kozhikode", "lat": 11.2588, "lon": 75.7804, "temp": 33.8, "hum": 85, "rain": 30.2, "wind": 13.8, "primary": "Flood"},
            {"name": "Wayanad", "lat": 11.6854, "lon": 76.1320, "temp": 28.5, "hum": 90, "rain": 45.8, "wind": 8.5, "primary": "Landslide"},
            {"name": "Kannur", "lat": 11.8745, "lon": 75.3704, "temp": 33.5, "hum": 83, "rain": 28.6, "wind": 14.2, "primary": "Flood"},
            {"name": "Kasaragod", "lat": 12.4996, "lon": 74.9869, "temp": 34.2, "hum": 82, "rain": 26.4, "wind": 12.8, "primary": "Flood"},
            {"name": "Alappuzha", "lat": 9.4981, "lon": 76.3388, "temp": 31.8, "hum": 88, "rain": 38.5, "wind": 11.5, "primary": "Flood"},
            {"name": "Pathanamthitta", "lat": 9.2648, "lon": 76.7870, "temp": 32.5, "hum": 86, "rain": 40.2, "wind": 9.8, "primary": "Flood"},
        ],
    },
    {
        "name": "Maharashtra",
        "districts": [
            {"name": "Mumbai", "lat": 19.0760, "lon": 72.8777, "temp": 34.5, "hum": 82, "rain": 25.8, "wind": 16.5, "primary": "Flood"},
            {"name": "Raigad", "lat": 18.5158, "lon": 73.1812, "temp": 33.8, "hum": 85, "rain": 38.5, "wind": 14.2, "primary": "Landslide"},
            {"name": "Ratnagiri", "lat": 16.9944, "lon": 73.3000, "temp": 33.2, "hum": 84, "rain": 42.5, "wind": 15.8, "primary": "Cyclone"},
            {"name": "Sindhudurg", "lat": 16.3497, "lon": 73.6617, "temp": 32.8, "hum": 85, "rain": 40.2, "wind": 14.5, "primary": "Cyclone"},
            {"name": "Thane", "lat": 19.2183, "lon": 72.9781, "temp": 34.8, "hum": 81, "rain": 28.6, "wind": 13.2, "primary": "Flood"},
            {"name": "Pune", "lat": 18.5204, "lon": 73.8567, "temp": 36.5, "hum": 72, "rain": 18.5, "wind": 11.5, "primary": "Flood"},
            {"name": "Nashik", "lat": 19.9975, "lon": 73.7898, "temp": 38.5, "hum": 65, "rain": 12.5, "wind": 9.8, "primary": "Drought"},
            {"name": "Aurangabad", "lat": 19.8762, "lon": 75.3433, "temp": 41.5, "hum": 55, "rain": 8.2, "wind": 8.5, "primary": "Drought"},
            {"name": "Latur", "lat": 18.4088, "lon": 76.5604, "temp": 41.8, "hum": 52, "rain": 6.5, "wind": 7.8, "primary": "Drought"},
            {"name": "Osmanabad", "lat": 18.1815, "lon": 76.0380, "temp": 42.2, "hum": 50, "rain": 5.8, "wind": 7.5, "primary": "Earthquake"},
        ],
    },
]


POPULATIONS: dict = {
    "Puri": 1498604, "Kendrapara": 1439891, "Jagatsinghpur": 1136604, "Bhadrak": 1506522,
    "Balasore": 2317419, "Cuttack": 2618708, "Bhubaneswar": 837737, "Ganjam": 3529031,
    "Mayurbhanj": 2513895, "Sambalpur": 1044410, "Dhemaji": 686133, "Lakhimpur": 1017996,
    "Dibrugarh": 1326335, "Jorhat": 1091295, "Sivasagar": 1151050, "Goalpara": 1008959,
    "Barpeta": 1693622, "Kamrup": 1516570, "Nagaon": 2826006, "Morigaon": 957423,
    "Krishna": 4529009, "Guntur": 4889230, "East Godavari": 5154296, "West Godavari": 3934782,
    "Visakhapatnam": 4288113, "Vizianagaram": 2342868, "Srikakulam": 2699471,
    "Kurnool": 4046601, "Nellore": 2963557, "Prakasam": 3392764,
    "Ernakulam": 3282388, "Thrissur": 3121200, "Palakkad": 2809934, "Malappuram": 4110956,
    "Kozhikode": 3086293, "Wayanad": 817420, "Kannur": 2523003, "Kasaragod": 1307375,
    "Alappuzha": 2127789, "Pathanamthitta": 1197490,
    "Mumbai": 12478447, "Raigad": 2634200, "Ratnagiri": 1615069, "Sindhudurg": 849651,
    "Thane": 11054131, "Pune": 9429408, "Nashik": 6107187, "Aurangabad": 3695928,
    "Latur": 2454196, "Osmanabad": 1657576,
}


def compute_risk(temp: float, hum: float, rain: float, wind: float):
    if temp > 42:
        heat = 90
    elif temp > 40:
        heat = 75
    elif temp > 38:
        heat = 55
    elif temp > 35:
        heat = 35
    else:
        heat = 15
    if hum > 85 and rain > 35:
        flood = 90
    elif hum > 80 and rain > 25:
        flood = 70
    elif hum > 70 and rain > 15:
        flood = 45
    else:
        flood = 15
    if wind > 20:
        windscore = 80
    elif wind > 15:
        windscore = 55
    elif wind > 10:
        windscore = 30
    else:
        windscore = 10
    score = heat * 0.4 + flood * 0.4 + windscore * 0.2
    if score >= 75:
        level = "critical"
    elif score >= 55:
        level = "high"
    elif score >= 30:
        level = "medium"
    else:
        level = "low"
    return level, round(score, 1)


def now_iso():
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


@router.get("/districts/high-risk-states")
async def get_high_risk_states():
    states = []
    for state in HIGH_RISK_STATES:
        districts = []
        for d in state["districts"]:
            level, score = compute_risk(d["temp"], d["hum"], d["rain"], d["wind"])
            districts.append({
                "name": d["name"],
                "state": state["name"],
                "lat": d["lat"],
                "lon": d["lon"],
                "temperature": d["temp"],
                "humidity": d["hum"],
                "rainfall": d["rain"],
                "windSpeed": d["wind"],
                "riskLevel": level,
                "riskScore": score,
                "primaryHazard": d["primary"],
                "population": POPULATIONS.get(d["name"], 500000),
            })
        states.append({"name": state["name"], "districts": districts})

    total = sum(len(s["districts"]) for s in states)
    return {"states": states, "totalDistricts": total, "lastUpdated": now_iso()}


@router.get("/districts/stats")
async def get_district_stats():
    all_districts = []
    for state in HIGH_RISK_STATES:
        for d in state["districts"]:
            level, score = compute_risk(d["temp"], d["hum"], d["rain"], d["wind"])
            all_districts.append({**d, "state": state["name"], "level": level, "score": score})

    high = sum(1 for d in all_districts if d["level"] in ("high", "critical"))
    medium = sum(1 for d in all_districts if d["level"] == "medium")
    low = sum(1 for d in all_districts if d["level"] == "low")
    avg_temp = round(sum(d["temp"] for d in all_districts) / len(all_districts), 1)
    avg_hum = round(sum(d["hum"] for d in all_districts) / len(all_districts), 1)
    avg_rain = round(sum(d["rain"] for d in all_districts) / len(all_districts), 1)

    hazard_counts: dict = {}
    for d in all_districts:
        hazard_counts[d["primary"]] = hazard_counts.get(d["primary"], 0) + 1
    most_common_hazard = max(hazard_counts.items(), key=lambda x: x[1])[0]

    critical_alerts = [
        f"{d['name']}, {d['state']}: {d['primary']} risk ({d['level'].upper()}) — "
        f"{d['temp']}°C, {d['rain']}mm rain"
        for d in all_districts if d["level"] in ("critical", "high")
    ][:5]

    return {
        "totalDistricts": len(all_districts),
        "highRiskCount": high,
        "mediumRiskCount": medium,
        "lowRiskCount": low,
        "avgTemperature": avg_temp,
        "avgHumidity": avg_hum,
        "avgRainfall": avg_rain,
        "mostCommonHazard": most_common_hazard,
        "criticalAlerts": critical_alerts,
    }
