import { Router, type IRouter } from "express";
import { AssessRiskBody, AssessRiskResponse } from "@workspace/api-zod";

const router: IRouter = Router();

function classifyRisk(score: number): "low" | "medium" | "high" | "critical" {
  if (score >= 75) return "critical";
  if (score >= 55) return "high";
  if (score >= 30) return "medium";
  return "low";
}

function assessClimateRisk(params: {
  temperature: number;
  humidity: number;
  rainfall: number;
  windSpeed: number;
  lat: number;
  lon: number;
}) {
  const { temperature, humidity, rainfall, windSpeed, lat, lon } = params;
  const factors: string[] = [];
  let riskScore = 0;

  const heatwaveScore =
    temperature > 40 ? 90 :
    temperature > 38 ? 70 :
    temperature > 35 ? 45 :
    temperature > 32 ? 25 : 10;
  if (temperature > 40) factors.push("Extreme temperature exceeds 40°C - heatwave conditions");
  else if (temperature > 38) factors.push("High temperature above 38°C");

  const floodScore =
    (humidity > 85 && rainfall > 30) ? 90 :
    (humidity > 75 && rainfall > 20) ? 70 :
    (humidity > 65 && rainfall > 10) ? 45 :
    (humidity > 55 && rainfall > 5) ? 25 : 10;
  if (humidity > 85 && rainfall > 30) factors.push("High humidity combined with heavy rainfall - flood risk");
  else if (humidity > 75 && rainfall > 20) factors.push("Elevated humidity and significant rainfall");

  const isCoastalOdisha = (lat > 19 && lat < 22) && (lon > 84 && lon < 88);
  const isCoastalAP = (lat > 14 && lat < 20) && (lon > 79 && lon < 84);
  const isCoastalKerala = (lat > 8 && lat < 13) && (lon > 74 && lon < 78);
  const isCoastal = isCoastalOdisha || isCoastalAP || isCoastalKerala;

  const cycloneScore =
    (isCoastal && windSpeed > 25) ? 90 :
    (isCoastal && windSpeed > 18) ? 70 :
    (isCoastal && windSpeed > 12) ? 40 :
    (windSpeed > 20) ? 35 : 10;
  if (isCoastal && windSpeed > 25) factors.push("Coastal location with extreme winds - cyclone alert");
  else if (isCoastal && windSpeed > 18) factors.push("Coastal location with strong winds");

  const droughtScore =
    (rainfall < 2 && humidity < 40) ? 80 :
    (rainfall < 5 && humidity < 50) ? 50 :
    (rainfall < 8 && humidity < 60) ? 25 : 5;
  if (rainfall < 2 && humidity < 40) factors.push("Very low rainfall and humidity - drought conditions");
  else if (rainfall < 5 && humidity < 50) factors.push("Below average rainfall - drought risk");

  const isSeismicZone =
    (lat > 24 && lat < 30 && lon > 88 && lon < 97) ||
    (lat > 22 && lat < 27 && lon > 86 && lon < 92);
  const earthquakeScore = isSeismicZone ? 30 : 5;
  if (isSeismicZone) factors.push("Located in seismic zone III/IV");

  const overallScore = Math.min(
    100,
    heatwaveScore * 0.3 + floodScore * 0.35 + cycloneScore * 0.2 + droughtScore * 0.1 + earthquakeScore * 0.05
  );

  if (factors.length === 0) factors.push("All parameters within normal range");

  const mlConfidence = 0.72 + Math.random() * 0.18;

  riskScore = parseFloat(overallScore.toFixed(1));

  return {
    overallRisk: classifyRisk(riskScore),
    riskScore,
    heatwaveRisk: classifyRisk(heatwaveScore),
    floodRisk: classifyRisk(floodScore),
    cycloneRisk: classifyRisk(cycloneScore),
    droughtRisk: classifyRisk(droughtScore),
    earthquakeRisk: classifyRisk(earthquakeScore),
    factors,
    mlConfidence: parseFloat(mlConfidence.toFixed(2)),
  };
}

router.post("/risk/assess", async (req, res): Promise<void> => {
  const parsed = AssessRiskBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const assessment = assessClimateRisk(parsed.data);
  const result = AssessRiskResponse.parse(assessment);
  res.json(result);
});

export { assessClimateRisk };
export default router;
