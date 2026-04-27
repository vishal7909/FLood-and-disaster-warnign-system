# FloodSentinel AI — Flood & Disaster Early Warning System

A complete end-to-end system with FastAPI backend, LSTM-structured ML model, and React dashboard.

---

## Folder Structure

```
flood-warning-system/
├── backend/
│   ├── main.py          ← FastAPI server + /predict endpoint
│   ├── model.py         ← LSTM-structured DisasterPredictor
│   └── requirements.txt
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── main.jsx
        └── App.jsx      ← Full React dashboard with Leaflet map
```

---

## How to Run

### 1. Backend (FastAPI)

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

API will be live at: http://localhost:8000
Swagger docs at:     http://localhost:8000/docs

Test manually:
```bash
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{"city": "Mumbai"}'
```

---

### 2. Frontend (React + Vite)

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Dashboard at: http://localhost:3000

---

## API Reference

### POST /predict
Request:
```json
{ "city": "Bangkok" }
```

Response:
```json
{
  "city": "Bangkok",
  "probability": 74.3,
  "risk_level": "HIGH",
  "disaster_type": "Flood",
  "confidence": 88.2,
  "alerts": ["⚠️ Prepare emergency kit", ...],
  "features": {
    "rainfall": 88.1,
    "river_level": 9.2,
    "temperature": 34.1,
    "humidity": 86.3,
    "latitude": 13.756,
    "longitude": 100.501,
    "elevation": 2.0
  }
}
```

---

## Supported Cities (with realistic data)
Mumbai, Chennai, Kolkata, Delhi, Bangalore, Hyderabad,
Miami, New York, Tokyo, Bangkok, Jakarta, Dhaka,
Kathmandu, Colombo, Manila

Any other city name will use randomized plausible values.

---

## Plugging in a Real Model

In `model.py`, replace the `DisasterPredictor` class internals:

```python
# 1. Save your trained PyTorch model
torch.save(model.state_dict(), "weights.pt")

# 2. In DisasterPredictor.__init__:
self.model = MyLSTMModel()
self.model.load_state_dict(torch.load("weights.pt"))
self.model.eval()

# 3. In predict():
with torch.no_grad():
    tensor = torch.tensor([self._normalize(features)], dtype=torch.float32)
    prob = float(torch.sigmoid(self.model(tensor)).item())
```

The `predict()` method signature stays the same — backend needs no changes.

---

## Risk Levels

| Level    | Probability | Action          |
|----------|-------------|-----------------|
| CRITICAL | ≥ 80%       | Evacuate now    |
| HIGH     | 60–79%      | Prepare kit     |
| MODERATE | 40–59%      | Monitor closely |
| LOW      | 20–39%      | Stay informed   |
| MINIMAL  | < 20%       | No action       |

---

## Disaster Types

- **Flood** — High rainfall + elevated river levels
- **Cyclone** — High humidity + temperature + rainfall
- **Landslide** — High elevation + heavy rain
- **Tsunami** — Low elevation + extreme river + rainfall
