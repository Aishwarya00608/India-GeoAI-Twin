"""
GeoAI Climate Risk Platform — Python FastAPI backend.

Drop-in replacement for the previous Express/TypeScript API server.
Serves the exact same endpoints under /api so the React frontend
keeps working without any changes.
"""
import os
import logging

import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes import health, weather, risk, advisory, simulation, districts


logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")
logger = logging.getLogger("api-server")

app = FastAPI(title="GeoAI Climate Risk API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, prefix="/api")
app.include_router(weather.router, prefix="/api")
app.include_router(risk.router, prefix="/api")
app.include_router(advisory.router, prefix="/api")
app.include_router(simulation.router, prefix="/api")
app.include_router(districts.router, prefix="/api")


if __name__ == "__main__":
    raw_port = os.environ.get("PORT")
    if not raw_port:
        raise RuntimeError("PORT environment variable is required but was not provided.")
    port = int(raw_port)
    logger.info(f"Server listening on port {port}")
    uvicorn.run(app, host="0.0.0.0", port=port, log_level="info")
