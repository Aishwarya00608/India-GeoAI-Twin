# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Contains a GeoAI Climate Risk Platform for India — a digital twin combining real-time APIs, ML-based risk prediction, and geospatial intelligence.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24 (frontend tooling only)
- **Python version**: 3.11 (backend)
- **Package manager**: pnpm (frontend), pip (backend)
- **API framework**: FastAPI + uvicorn (Python) — converted from Express on 2026-04-25
- **HTTP client**: httpx (async, used for OpenWeather calls)
- **Validation**: Pydantic models on the Python side, Zod schemas on the frontend (generated via Orval)
- **API codegen**: Orval (from OpenAPI spec) — drives the React Query hooks consumed by the frontend
- **Frontend**: React + Vite + TypeScript, Tailwind CSS, shadcn/ui, Leaflet.js, Recharts, Framer Motion

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Python FastAPI server (weather, risk, advisory, simulation, districts)
│   │   └── python/         # main.py + routes/ (health, weather, risk, advisory, simulation, districts)
│   └── climate-risk-platform/  # React + Vite frontend (GeoAI Climate Dashboard)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml     # pnpm workspace
├── tsconfig.base.json      # Shared TS options
├── tsconfig.json           # Root TS project references
└── package.json            # Root package with hoisted devDeps
```

## Application Features

### GeoAI Climate Risk Platform (`artifacts/climate-risk-platform`)

**Dashboard (`/`)**: Mission Control view with weather sensors, risk assessment, district stats.
**GeoAI Map (`/map`)**: Full-screen Leaflet.js map centered on India with 50 district markers across 5 high-risk states (Odisha, Assam, Andhra Pradesh, Kerala, Maharashtra). Color-coded risk: red=high/critical, orange=medium, green=low.
**AI Forecast (`/forecast`)**: 15-day temperature trend and rainfall prediction charts using Recharts.
**Advisory (`/advisory`)**: Farmer Mode / City Mode advisory system with actionable alerts.
**Digital Twin Simulation (`/simulation`)**: Parametric simulation — adjust rainfall (+/-50%) and temperature (+/-5°C) to see projected risk changes and flood zone expansion.
**Districts (`/districts`)**: Sortable district registry table for all 50 districts in the 5 high-risk states.

### API Server (`artifacts/api-server`)

Routes:
- `GET /api/weather/current?lat=&lon=&apiKey=` — Current weather (simulated or live via OpenWeather)
- `GET /api/weather/forecast?lat=&lon=&apiKey=` — 15-day forecast
- `POST /api/risk/assess` — ML+rule-based risk assessment (heatwave, flood, cyclone, drought, earthquake)
- `POST /api/advisory/get` — Farmer/City mode advisory messages
- `POST /api/simulation/run` — Digital twin scenario simulation
- `GET /api/districts/high-risk-states` — All district data for 5 states
- `GET /api/districts/stats` — Aggregate risk stats

## Risk Logic

- `temp > 40°C` → heatwave risk HIGH
- `humidity > 85% AND rainfall > 30mm` → flood risk HIGH/CRITICAL
- Coastal location + `wind > 25 m/s` → cyclone risk HIGH
- `rainfall < 2mm AND humidity < 40%` → drought risk HIGH
- Seismic zone detection by lat/lon → earthquake risk

## OpenWeather API Key

Users can optionally provide their OpenWeather API key in the UI (saved to localStorage). Without it, the platform uses realistic simulated data based on geographic and seasonal patterns.

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.
