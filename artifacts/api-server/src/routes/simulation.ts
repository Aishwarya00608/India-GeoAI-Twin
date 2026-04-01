import { Router, type IRouter } from "express";
import { RunSimulationBody, RunSimulationResponse } from "@workspace/api-zod";
import { assessClimateRisk } from "./risk.js";

const router: IRouter = Router();

router.post("/simulation/run", async (req, res): Promise<void> => {
  const parsed = RunSimulationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { baseWeather, rainfallChange, temperatureChange, lat, lon } = parsed.data;

  const originalRisk = assessClimateRisk({
    temperature: baseWeather.temperature,
    humidity: baseWeather.humidity,
    rainfall: baseWeather.rainfall,
    windSpeed: baseWeather.windSpeed,
    lat,
    lon,
  });

  const modifiedRainfall = baseWeather.rainfall * (1 + rainfallChange / 100);
  const modifiedTemperature = baseWeather.temperature + temperatureChange;
  const modifiedHumidity = Math.min(100, baseWeather.humidity + rainfallChange * 0.2);

  const modifiedWeather = {
    ...baseWeather,
    temperature: parseFloat(modifiedTemperature.toFixed(1)),
    feelsLike: parseFloat((modifiedTemperature + modifiedHumidity * 0.05).toFixed(1)),
    rainfall: parseFloat(modifiedRainfall.toFixed(1)),
    humidity: parseFloat(modifiedHumidity.toFixed(1)),
    timestamp: new Date().toISOString(),
    source: "simulated",
  };

  const simulatedRisk = assessClimateRisk({
    temperature: modifiedTemperature,
    humidity: modifiedHumidity,
    rainfall: modifiedRainfall,
    windSpeed: baseWeather.windSpeed,
    lat,
    lon,
  });

  const floodZoneExpansion = rainfallChange > 0
    ? parseFloat((rainfallChange * 0.8 + (modifiedHumidity > 80 ? 15 : 0)).toFixed(1))
    : 0;

  const affectedAreas: string[] = [];
  if (floodZoneExpansion > 30) {
    affectedAreas.push("Coastal low-lying agricultural areas");
    affectedAreas.push("River delta regions");
    affectedAreas.push("Urban flood-prone zones");
  } else if (floodZoneExpansion > 15) {
    affectedAreas.push("Riverside settlements");
    affectedAreas.push("Low-elevation croplands");
  } else if (floodZoneExpansion > 0) {
    affectedAreas.push("Isolated low-lying pockets");
  }

  if (modifiedTemperature > 42) {
    affectedAreas.push("Dense urban heat islands");
    affectedAreas.push("Informal settlements without cooling");
  }

  const insights: string[] = [];

  if (rainfallChange > 0) {
    insights.push(`A ${rainfallChange}% increase in rainfall expands flood zones by ~${floodZoneExpansion}%`);
    if (modifiedRainfall > 30) {
      insights.push("Rainfall exceeds safe threshold — activation of flood early warning systems recommended");
    }
  } else if (rainfallChange < 0) {
    insights.push(`A ${Math.abs(rainfallChange)}% reduction in rainfall increases drought risk significantly`);
  }

  if (temperatureChange > 0) {
    insights.push(`+${temperatureChange}°C rise increases heatwave severity from ${originalRisk.heatwaveRisk} to ${simulatedRisk.heatwaveRisk}`);
    if (modifiedTemperature > 40) {
      insights.push("Heat index crosses critical threshold — agricultural losses expected to increase 30-40%");
    }
  }

  if (simulatedRisk.riskScore > originalRisk.riskScore + 20) {
    insights.push(`Overall risk increases from ${originalRisk.riskScore} to ${simulatedRisk.riskScore} — a ${(simulatedRisk.riskScore - originalRisk.riskScore).toFixed(0)} point escalation`);
  }

  if (insights.length === 0) {
    insights.push("Scenario changes have minimal impact on overall risk profile");
  }

  const scenarioParts = [];
  if (rainfallChange !== 0) scenarioParts.push(`rainfall ${rainfallChange > 0 ? "+" : ""}${rainfallChange}%`);
  if (temperatureChange !== 0) scenarioParts.push(`temperature ${temperatureChange > 0 ? "+" : ""}${temperatureChange}°C`);
  const scenario = scenarioParts.length > 0
    ? `Scenario: ${scenarioParts.join(", ")}`
    : "Baseline scenario — no changes applied";

  const result = RunSimulationResponse.parse({
    scenario,
    modifiedWeather,
    originalRisk,
    simulatedRisk,
    floodZoneExpansion,
    affectedAreas: affectedAreas.length > 0 ? affectedAreas : ["No additional areas affected"],
    insights,
  });

  res.json(result);
});

export default router;
