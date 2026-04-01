import { Router, type IRouter } from "express";
import { GetAdvisoryBody, GetAdvisoryResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/advisory/get", async (req, res): Promise<void> => {
  const parsed = GetAdvisoryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { mode, riskData, weatherData, location } = parsed.data;
  const advisories: Array<{
    type: "warning" | "alert" | "recommendation" | "info";
    title: string;
    message: string;
    priority: "urgent" | "high" | "medium" | "low";
  }> = [];

  if (mode === "farmer") {
    if (weatherData.temperature > 40) {
      advisories.push({
        type: "alert",
        title: "Extreme Heat - Halt Outdoor Work",
        message: `Temperature at ${weatherData.temperature}°C is critically high. Suspend all field activities between 11 AM and 4 PM. Provide shade and water for livestock every 2 hours.`,
        priority: "urgent",
      });
    }
    if (weatherData.rainfall > 25) {
      advisories.push({
        type: "warning",
        title: "Delay Sowing Operations",
        message: `Heavy rainfall (${weatherData.rainfall}mm) makes soil conditions unsuitable for sowing. Delay sowing of paddy, soybean, and groundnut by 5-7 days. Ensure field drainage channels are clear.`,
        priority: "high",
      });
    }
    if (riskData.floodRisk === "high" || riskData.floodRisk === "critical") {
      advisories.push({
        type: "alert",
        title: "Flood Risk - Protect Crops",
        message: "Flood risk is high. Harvest any ready crops immediately. Elevate grain storage above potential flood levels. Move livestock to higher ground.",
        priority: "urgent",
      });
    }
    if (riskData.droughtRisk === "high" || riskData.droughtRisk === "critical") {
      advisories.push({
        type: "recommendation",
        title: "Start Supplemental Irrigation",
        message: `Low rainfall (${weatherData.rainfall}mm) with humidity at ${weatherData.humidity}%. Activate drip irrigation for kharif crops. Apply mulching to retain soil moisture. Consider shifting to drought-tolerant varieties.`,
        priority: "high",
      });
    } else if (weatherData.humidity > 75 && weatherData.rainfall > 10) {
      advisories.push({
        type: "info",
        title: "Irrigation Not Required Today",
        message: `Adequate rainfall (${weatherData.rainfall}mm) and high humidity (${weatherData.humidity}%) — skip irrigation today. Monitor for waterlogging in low-lying fields.`,
        priority: "low",
      });
    }
    if (weatherData.humidity > 85 && weatherData.temperature > 28) {
      advisories.push({
        type: "warning",
        title: "Disease Alert - Monitor Crops",
        message: "High humidity combined with warm temperatures creates ideal conditions for fungal diseases (blast, blight). Apply preventive fungicide spray on paddy and vegetable crops.",
        priority: "medium",
      });
    }
    if (riskData.cycloneRisk === "high" || riskData.cycloneRisk === "critical") {
      advisories.push({
        type: "alert",
        title: "Cyclone Warning - Secure Farm Assets",
        message: "Cyclone conditions detected. Secure all farm equipment, greenhouse structures. Harvest any standing crops that are ready. Do not venture to open fields.",
        priority: "urgent",
      });
    }
    if (advisories.length === 0) {
      advisories.push({
        type: "info",
        title: "Conditions Favorable for Farming",
        message: "Weather conditions are within acceptable range. Continue routine field operations. Monitor forecasts for next 72 hours before major decisions.",
        priority: "low",
      });
    }
  } else {
    if (riskData.heatwaveRisk === "high" || riskData.heatwaveRisk === "critical") {
      advisories.push({
        type: "alert",
        title: "Heatwave Alert - Public Health Emergency",
        message: `Temperature at ${weatherData.temperature}°C. Avoid outdoor exposure between 11 AM and 5 PM. Open cooling centers in public buildings. Check on elderly, children, and outdoor workers.`,
        priority: "urgent",
      });
    }
    if (riskData.floodRisk === "high" || riskData.floodRisk === "critical") {
      advisories.push({
        type: "alert",
        title: "Flood Warning - Evacuate Low-Lying Areas",
        message: `Severe flood risk due to heavy rainfall (${weatherData.rainfall}mm) and high humidity (${weatherData.humidity}%). Residents in flood-prone zones should move to higher ground. Follow NDRF evacuation instructions.`,
        priority: "urgent",
      });
    }
    if (riskData.cycloneRisk === "high" || riskData.cycloneRisk === "critical") {
      advisories.push({
        type: "alert",
        title: "Cyclone Alert - Shelter in Place",
        message: `Wind speeds at ${weatherData.windSpeed} m/s with escalating conditions. Do not leave shelter until all-clear issued by authorities. Secure loose objects, stock emergency supplies.`,
        priority: "urgent",
      });
    }
    if (weatherData.temperature > 38 && riskData.heatwaveRisk !== "high" && riskData.heatwaveRisk !== "critical") {
      advisories.push({
        type: "warning",
        title: "Heat Advisory - Take Precautions",
        message: "Elevated temperatures expected. Drink water regularly even if not thirsty. Wear light clothing. Construction sites and outdoor work must provide breaks every 30 minutes.",
        priority: "high",
      });
    }
    if (weatherData.windSpeed > 15) {
      advisories.push({
        type: "warning",
        title: "Strong Wind Advisory",
        message: `Wind speeds reaching ${weatherData.windSpeed} m/s. Avoid coastal and open areas. Secure outdoor advertising boards and construction material. Check road conditions before travel.`,
        priority: "medium",
      });
    }
    if (weatherData.humidity > 80 && weatherData.rainfall > 15) {
      advisories.push({
        type: "info",
        title: "Waterlogging Expected on Roads",
        message: "Heavy rainfall and high humidity may cause waterlogging. Avoid low-lying roads and underpasses. Allow extra travel time. Report waterlogging to municipal authorities.",
        priority: "medium",
      });
    }
    if (advisories.length === 0) {
      advisories.push({
        type: "info",
        title: "Normal Weather Conditions",
        message: `Current conditions in ${location ?? "your area"} are within normal parameters. No active alerts. Stay updated with local IMD bulletins.`,
        priority: "low",
      });
    }
  }

  const urgentCount = advisories.filter((a) => a.priority === "urgent").length;
  const highCount = advisories.filter((a) => a.priority === "high").length;

  let summary = "";
  if (urgentCount > 0) {
    summary = `${urgentCount} URGENT alert${urgentCount > 1 ? "s" : ""} active. Immediate action required.`;
  } else if (highCount > 0) {
    summary = `${highCount} high-priority advisory issued. Review and take necessary precautions.`;
  } else {
    summary = `Conditions manageable. ${advisories.length} routine advisory issued.`;
  }

  const result = GetAdvisoryResponse.parse({ mode, advisories, summary });
  res.json(result);
});

export default router;
