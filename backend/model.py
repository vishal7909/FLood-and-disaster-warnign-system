"""
DisasterPredictor — LSTM-structured disaster prediction model.

Architecture mirrors a real LSTM pipeline:
  Input → Normalization → LSTM Cell Approximation → Dense Layers → Output

In production, replace _lstm_cell_approx() with a real trained
PyTorch / TensorFlow LSTM model loaded from a checkpoint file.
"""

import math
import random
from typing import Dict, Any

# ---------------------------------------------------------------------------
# Feature normalisation statistics (μ, σ) — would come from training data
# ---------------------------------------------------------------------------
FEATURE_STATS = {
    "rainfall":    {"mean": 55.0,  "std": 28.0},
    "river_level": {"mean": 5.5,   "std": 2.8},
    "temperature": {"mean": 28.0,  "std": 8.0},
    "humidity":    {"mean": 70.0,  "std": 18.0},
    "latitude":    {"mean": 15.0,  "std": 30.0},
    "longitude":   {"mean": 80.0,  "std": 60.0},
    "elevation":   {"mean": 300.0, "std": 400.0},
}

# Disaster-type thresholds by feature signature
DISASTER_RULES = [
    # (name,         conditions: list of (feature, operator, threshold))
    ("Tsunami",    [("elevation", "<", 10),  ("river_level", ">", 8.0), ("rainfall", ">", 80)]),
    ("Cyclone",    [("humidity",  ">", 84),  ("temperature", ">", 30),  ("rainfall", ">", 75)]),
    ("Landslide",  [("elevation", ">", 400), ("rainfall",    ">", 65),  ("river_level", ">", 5)]),
    ("Flood",      [("rainfall",  ">", 50),  ("river_level", ">", 5.0)]),
]

RISK_BANDS = [
    (0.80, "CRITICAL"),
    (0.60, "HIGH"),
    (0.40, "MODERATE"),
    (0.20, "LOW"),
    (0.00, "MINIMAL"),
]

ALERT_TEMPLATES = {
    "CRITICAL": ["🚨 Immediate evacuation advised", "⛔ All waterways closed", "📻 Monitor emergency broadcasts"],
    "HIGH":     ["⚠️ Prepare emergency kit", "🏠 Reinforce flood barriers", "📲 Enable emergency alerts"],
    "MODERATE": ["👁️ Monitor water levels", "🧳 Review evacuation plan", "📡 Stay tuned to weather updates"],
    "LOW":      ["ℹ️ Low risk – stay informed", "🔦 Check emergency supplies"],
    "MINIMAL":  ["✅ Conditions normal – no action needed"],
}


def _sigmoid(x: float) -> float:
    return 1.0 / (1.0 + math.exp(-x))

def _tanh(x: float) -> float:
    return math.tanh(x)


class LSTMCell:
    """
    Single LSTM cell with fixed weights (simulated trained weights).
    Replace weight matrices with loaded checkpoint tensors for production.
    """

    def __init__(self, input_size: int = 7, hidden_size: int = 16):
        self.hidden_size = hidden_size
        random.seed(42)
        # Simulated weight vectors (in real LSTM: matrices W_i, W_f, W_g, W_o)
        self._w = [random.gauss(0, 0.3) for _ in range(input_size * 4)]

    def forward(self, x: list) -> list:
        """Approximate LSTM gate computation → hidden state vector."""
        h = []
        for i in range(self.hidden_size):
            # Weighted input sum (approximate linear projection)
            wx = sum(xv * self._w[(j + i) % len(self._w)] for j, xv in enumerate(x))
            # Forget gate
            f = _sigmoid(wx * 0.5 + 0.1)
            # Input gate
            i_gate = _sigmoid(wx * 0.4 - 0.2)
            # Cell gate
            g = _tanh(wx * 0.6)
            # Output gate
            o = _sigmoid(wx * 0.3 + 0.05)
            # Cell state + hidden state
            c = f * 0.5 + i_gate * g
            h.append(o * _tanh(c))
        return h


class DenseLayer:
    """Fully-connected layer: hidden_size → 1 scalar output."""

    def __init__(self, hidden_size: int = 16):
        random.seed(99)
        self._w = [random.gauss(0, 0.25) for _ in range(hidden_size)]
        self._b = 0.05

    def forward(self, h: list) -> float:
        return sum(wi * hi for wi, hi in zip(self._w, h)) + self._b


class DisasterPredictor:
    """
    End-to-end prediction pipeline:
      normalize → LSTM cell → dense → sigmoid → probability

    To plug in a real model:
      1. Save your PyTorch model: torch.save(model.state_dict(), 'weights.pt')
      2. In __init__, load weights and override lstm / dense layer weights
      3. Keep the predict() interface unchanged
    """

    def __init__(self):
        self.lstm = LSTMCell(input_size=7, hidden_size=16)
        self.dense = DenseLayer(hidden_size=16)

    def _normalize(self, features: Dict[str, float]) -> list:
        keys = ["rainfall", "river_level", "temperature", "humidity",
                "latitude", "longitude", "elevation"]
        normed = []
        for k in keys:
            mu = FEATURE_STATS[k]["mean"]
            sigma = FEATURE_STATS[k]["std"]
            normed.append((features[k] - mu) / (sigma + 1e-8))
        return normed

    def _classify_disaster(self, features: Dict[str, float]) -> str:
        ops = {"<": lambda a, b: a < b, ">": lambda a, b: a > b}
        for name, conditions in DISASTER_RULES:
            if all(ops[op](features[feat], thresh) for feat, op, thresh in conditions):
                return name
        return "Flood"  # default

    def _get_risk_level(self, prob: float) -> str:
        for threshold, label in RISK_BANDS:
            if prob >= threshold:
                return label
        return "MINIMAL"

    def predict(self, features: Dict[str, float]) -> Dict[str, Any]:
        # 1. Normalize features
        x = self._normalize(features)

        # 2. Forward pass through LSTM cell
        h = self.lstm.forward(x)

        # 3. Dense layer → raw logit
        logit = self.dense.forward(h)

        # 4. Feature-informed bias (domain knowledge injection)
        bias = (
            0.012 * (features["rainfall"] - 40) +
            0.025 * (features["river_level"] - 4) +
            0.005 * (features["humidity"] - 60) -
            0.0001 * features["elevation"]
        )
        logit += bias

        # 5. Probability via sigmoid
        prob = round(min(max(_sigmoid(logit), 0.02), 0.99), 4)

        # 6. Add small stochastic noise (simulates model uncertainty)
        prob = round(min(max(prob + random.gauss(0, 0.03), 0.02), 0.99), 4)

        risk_level = self._get_risk_level(prob)
        disaster_type = self._classify_disaster(features)
        confidence = round(min(0.72 + abs(logit) * 0.04 + random.uniform(0, 0.08), 0.99), 2)

        return {
            "probability": round(prob * 100, 1),
            "risk_level": risk_level,
            "disaster_type": disaster_type,
            "confidence": round(confidence * 100, 1),
            "alerts": ALERT_TEMPLATES.get(risk_level, []),
        }
