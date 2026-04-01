import { Router, type IRouter } from "express";
import {
  GetCurrentWeatherQueryParams,
  GetCurrentWeatherResponse,
  GetWeatherForecastQueryParams,
  GetWeatherForecastResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function generateSimulatedWeather(lat: number, lon: number) {
  const isCoastal = lon > 76 && (lat < 13 || lat > 19);
  const isMonsoon = true;
  const baseTemp = 25 + Math.sin((lat - 8) * 0.3) * 8 + (isCoastal ? -2 : 0);
  const humidity = 60 + Math.random() * 30 + (isCoastal ? 10 : 0);
  const rainfall = Math.random() * 15 + (isMonsoon ? 5 : 0);
  const windSpeed = 3 + Math.random() * 8 + (isCoastal ? 3 : 0);

  const descriptions = [
    "Partly cloudy with chance of showers",
    "Heavy monsoon rainfall expected",
    "Hot and humid conditions",
    "Overcast skies with moderate rainfall",
    "Thunderstorms likely in evening",
  ];

  return {
    temperature: parseFloat(baseTemp.toFixed(1)),
    feelsLike: parseFloat((baseTemp + humidity * 0.05).toFixed(1)),
    humidity: parseFloat(humidity.toFixed(1)),
    windSpeed: parseFloat(windSpeed.toFixed(1)),
    rainfall: parseFloat(rainfall.toFixed(1)),
    description: descriptions[Math.floor(Math.random() * descriptions.length)],
    lat,
    lon,
    timestamp: new Date().toISOString(),
  };
}

async function fetchOpenWeather(lat: number, lon: number, apiKey: string) {
  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`OpenWeather API error: ${response.status}`);
  }
  const data = await response.json() as any;
  return {
    temperature: data.main.temp,
    feelsLike: data.main.feels_like,
    humidity: data.main.humidity,
    windSpeed: data.wind.speed,
    rainfall: data.rain?.["1h"] ?? 0,
    description: data.weather[0]?.description ?? "Unknown",
    location: data.name,
    lat,
    lon,
    timestamp: new Date().toISOString(),
    source: "openweather" as const,
  };
}

function getLocationName(lat: number, lon: number): string {
  const cities: Array<{ name: string; lat: number; lon: number }> = [
    { name: "Bhubaneswar, Odisha", lat: 20.2961, lon: 85.8245 },
    { name: "Guwahati, Assam", lat: 26.1445, lon: 91.7362 },
    { name: "Visakhapatnam, Andhra Pradesh", lat: 17.6868, lon: 83.2185 },
    { name: "Thiruvananthapuram, Kerala", lat: 8.5241, lon: 76.9366 },
    { name: "Mumbai, Maharashtra", lat: 19.0760, lon: 72.8777 },
    { name: "Puri, Odisha", lat: 19.8135, lon: 85.8312 },
    { name: "Dibrugarh, Assam", lat: 27.4728, lon: 94.9120 },
    { name: "Vijayawada, Andhra Pradesh", lat: 16.5062, lon: 80.6480 },
    { name: "Kochi, Kerala", lat: 9.9312, lon: 76.2673 },
    { name: "Pune, Maharashtra", lat: 18.5204, lon: 73.8567 },
  ];

  let closest = cities[0];
  let minDist = Infinity;
  for (const city of cities) {
    const dist = Math.sqrt(Math.pow(city.lat - lat, 2) + Math.pow(city.lon - lon, 2));
    if (dist < minDist) {
      minDist = dist;
      closest = city;
    }
  }
  return minDist < 2 ? closest.name : `Location (${lat.toFixed(2)}N, ${lon.toFixed(2)}E)`;
}

router.get("/weather/current", async (req, res): Promise<void> => {
  const parsed = GetCurrentWeatherQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { lat, lon, apiKey } = parsed.data;
  const location = getLocationName(lat, lon);

  try {
    let weatherRaw: any;
    let source: string;

    if (apiKey && apiKey.length > 10) {
      try {
        weatherRaw = await fetchOpenWeather(lat, lon, apiKey);
        weatherRaw.location = weatherRaw.location || location;
        source = "openweather";
      } catch (e) {
        req.log.warn({ err: e }, "OpenWeather API failed, using simulated data");
        weatherRaw = generateSimulatedWeather(lat, lon);
        weatherRaw.location = location;
        source = "simulated";
      }
    } else {
      weatherRaw = generateSimulatedWeather(lat, lon);
      weatherRaw.location = location;
      source = "simulated";
    }

    const result = GetCurrentWeatherResponse.parse({ ...weatherRaw, source });
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Error fetching weather");
    res.status(500).json({ error: "Failed to fetch weather data" });
  }
});

router.get("/weather/forecast", async (req, res): Promise<void> => {
  const parsed = GetWeatherForecastQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { lat, lon, apiKey } = parsed.data;
  const location = getLocationName(lat, lon);

  try {
    let days: any[];
    let source = "simulated";

    if (apiKey && apiKey.length > 10) {
      try {
        const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
        const response = await fetch(url);
        if (response.ok) {
          const data = await response.json() as any;
          const byDay: Record<string, any[]> = {};
          for (const item of data.list) {
            const date = item.dt_txt.split(" ")[0];
            if (!byDay[date]) byDay[date] = [];
            byDay[date].push(item);
          }
          days = Object.entries(byDay).slice(0, 15).map(([date, items]) => {
            const temps = items.map((i: any) => i.main.temp);
            const rain = items.reduce((s: number, i: any) => s + (i.rain?.["3h"] ?? 0), 0);
            const humidity = items.reduce((s: number, i: any) => s + i.main.humidity, 0) / items.length;
            const wind = items.reduce((s: number, i: any) => s + i.wind.speed, 0) / items.length;
            const tempMax = Math.max(...temps);
            const tempMin = Math.min(...temps);
            const riskLevel = tempMax > 42 ? "high" : (rain > 20 || tempMax > 38) ? "medium" : "low";
            return {
              date,
              tempMax: parseFloat(tempMax.toFixed(1)),
              tempMin: parseFloat(tempMin.toFixed(1)),
              humidity: parseFloat(humidity.toFixed(1)),
              rainfall: parseFloat(rain.toFixed(1)),
              windSpeed: parseFloat(wind.toFixed(1)),
              description: items[0].weather[0]?.description ?? "Variable",
              riskLevel,
            };
          });
          source = "openweather";
        } else {
          throw new Error("API error");
        }
      } catch {
        days = generateForecastDays(lat, lon);
      }
    } else {
      days = generateForecastDays(lat, lon);
    }

    const result = GetWeatherForecastResponse.parse({ location, lat, lon, days, source });
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Error fetching forecast");
    res.status(500).json({ error: "Failed to fetch forecast" });
  }
});

function generateForecastDays(lat: number, lon: number) {
  const isCoastal = lon > 76 && (lat < 13 || lat > 19);
  const baseTemp = 25 + Math.sin((lat - 8) * 0.3) * 8;
  const days = [];
  const descriptions = [
    "Partly cloudy with showers",
    "Heavy rainfall",
    "Hot and humid",
    "Thunderstorms",
    "Overcast",
    "Moderate rain",
    "Clear with haze",
  ];

  for (let i = 0; i < 15; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    const dateStr = date.toISOString().split("T")[0];
    const variance = (Math.random() - 0.5) * 4;
    const tempMax = parseFloat((baseTemp + variance + 3).toFixed(1));
    const tempMin = parseFloat((baseTemp + variance - 4).toFixed(1));
    const rainfall = parseFloat((Math.random() * 25 + (isCoastal ? 5 : 0)).toFixed(1));
    const humidity = parseFloat((60 + Math.random() * 25).toFixed(1));
    const windSpeed = parseFloat((3 + Math.random() * 8).toFixed(1));
    const riskLevel: "low" | "medium" | "high" =
      tempMax > 42 ? "high" : (rainfall > 20 || tempMax > 38) ? "medium" : "low";

    days.push({
      date: dateStr,
      tempMax,
      tempMin,
      humidity,
      rainfall,
      windSpeed,
      description: descriptions[i % descriptions.length],
      riskLevel,
    });
  }
  return days;
}

export default router;
