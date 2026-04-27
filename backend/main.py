from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from model import DisasterPredictor
import random

app = FastAPI(title="Flood & Disaster Early Warning System")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

predictor = DisasterPredictor()

# Simulated city geo/climate database
CITY_DATA = {
    "mumbai":      {"lat": 19.076, "lon": 72.877, "elevation": 14,  "base_rainfall": 85, "base_river": 7.2, "base_temp": 32, "base_humidity": 85},
    "chennai":     {"lat": 13.082, "lon": 80.270, "elevation": 6,   "base_rainfall": 72, "base_river": 6.1, "base_temp": 34, "base_humidity": 78},
    "kolkata":     {"lat": 22.572, "lon": 88.363, "elevation": 9,   "base_rainfall": 78, "base_river": 8.4, "base_temp": 30, "base_humidity": 82},
    "delhi":       {"lat": 28.613, "lon": 77.209, "elevation": 216, "base_rainfall": 35, "base_river": 3.1, "base_temp": 38, "base_humidity": 45},
    "bangalore":   {"lat": 12.971, "lon": 77.594, "elevation": 920, "base_rainfall": 48, "base_river": 2.8, "base_temp": 27, "base_humidity": 68},
    "hyderabad":   {"lat": 17.385, "lon": 78.486, "elevation": 542, "base_rainfall": 55, "base_river": 4.2, "base_temp": 33, "base_humidity": 60},
    "miami":       {"lat": 25.761, "lon": -80.191,"elevation": 2,   "base_rainfall": 90, "base_river": 5.5, "base_temp": 31, "base_humidity": 88},
    "new york":    {"lat": 40.712, "lon": -74.005,"elevation": 10,  "base_rainfall": 40, "base_river": 3.8, "base_temp": 22, "base_humidity": 62},
    "tokyo":       {"lat": 35.676, "lon": 139.650,"elevation": 40,  "base_rainfall": 65, "base_river": 5.9, "base_temp": 25, "base_humidity": 72},
    "bangkok":     {"lat": 13.756, "lon": 100.501,"elevation": 2,   "base_rainfall": 88, "base_river": 8.9, "base_temp": 34, "base_humidity": 86},
    "jakarta":     {"lat": -6.208, "lon": 106.845,"elevation": 8,   "base_rainfall": 92, "base_river": 9.1, "base_temp": 33, "base_humidity": 90},
    "dhaka":       {"lat": 23.810, "lon": 90.412, "elevation": 4,   "base_rainfall": 95, "base_river": 9.5, "base_temp": 32, "base_humidity": 88},
    "kathmandu":   {"lat": 27.717, "lon": 85.324, "elevation": 1400,"base_rainfall": 62, "base_river": 5.1, "base_temp": 20, "base_humidity": 72},
    "colombo":     {"lat": 6.927,  "lon": 79.861, "elevation": 7,   "base_rainfall": 82, "base_river": 7.8, "base_temp": 30, "base_humidity": 83},
    "manila":      {"lat": 14.599, "lon": 120.984,"elevation": 15,  "base_rainfall": 88, "base_river": 7.5, "base_temp": 32, "base_humidity": 82},
}

class PredictRequest(BaseModel):
    city: str

@app.post("/predict")
def predict(request: PredictRequest):
    city_key = request.city.strip().lower()
    
    if city_key in CITY_DATA:
        d = CITY_DATA[city_key]
        noise = lambda base, pct: base * (1 + random.uniform(-pct, pct))
        features = {
            "rainfall":    round(noise(d["base_rainfall"], 0.25), 2),
            "river_level": round(noise(d["base_river"], 0.30), 2),
            "temperature": round(noise(d["base_temp"], 0.10), 2),
            "humidity":    round(noise(d["base_humidity"], 0.10), 2),
            "latitude":    d["lat"],
            "longitude":   d["lon"],
            "elevation":   d["elevation"],
        }
    else:
        # Generic fallback with random geo within plausible ranges
        features = {
            "rainfall":    round(random.uniform(20, 100), 2),
            "river_level": round(random.uniform(1.5, 10.0), 2),
            "temperature": round(random.uniform(18, 40), 2),
            "humidity":    round(random.uniform(40, 95), 2),
            "latitude":    round(random.uniform(-60, 60), 3),
            "longitude":   round(random.uniform(-180, 180), 3),
            "elevation":   round(random.uniform(0, 1500), 1),
        }

    result = predictor.predict(features)
    return {
        "city": request.city,
        "probability": result["probability"],
        "risk_level": result["risk_level"],
        "disaster_type": result["disaster_type"],
        "features": features,
        "confidence": result["confidence"],
        "alerts": result["alerts"],
    }

@app.get("/health")
def health():
    return {"status": "ok", "model": "DisasterPredictor-v1"}
