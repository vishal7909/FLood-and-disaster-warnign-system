import { useState, useEffect, useRef } from "react";

// ─── Inline CSS ─────────────────────────────────────────────────────────────
const STYLE = `
  @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;600;800&family=IBM+Plex+Mono:wght@300;400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg0: #050b14;
    --bg1: #08111f;
    --bg2: #0d1a2e;
    --bg3: #0f2040;
    --border: rgba(0,200,255,0.12);
    --cyan: #00c8ff;
    --cyan2: #00ffd0;
    --red: #ff4455;
    --orange: #ff8c42;
    --yellow: #ffd166;
    --green: #06d6a0;
    --text: #cce8f4;
    --muted: #5a7f99;
    --glow: 0 0 20px rgba(0,200,255,0.3);
  }

  html, body, #root { height: 100%; }
  body { background: var(--bg0); color: var(--text); font-family: 'IBM Plex Mono', monospace; overflow-x: hidden; }

  /* Animated grid background */
  body::before {
    content: '';
    position: fixed; inset: 0; z-index: 0;
    background-image:
      linear-gradient(rgba(0,200,255,0.03) 1px, transparent 1px),
      linear-gradient(90deg, rgba(0,200,255,0.03) 1px, transparent 1px);
    background-size: 40px 40px;
    animation: gridPan 30s linear infinite;
    pointer-events: none;
  }
  @keyframes gridPan { from { background-position: 0 0; } to { background-position: 40px 40px; } }

  .app { position: relative; z-index: 1; min-height: 100vh; display: flex; flex-direction: column; }

  /* ── Header ── */
  header {
    padding: 18px 32px;
    display: flex; align-items: center; justify-content: space-between;
    border-bottom: 1px solid var(--border);
    background: rgba(5,11,20,0.85);
    backdrop-filter: blur(12px);
    position: sticky; top: 0; z-index: 100;
  }
  .logo { display: flex; align-items: center; gap: 14px; }
  .logo-icon { width: 38px; height: 38px; position: relative; }
  .logo-icon svg { width: 100%; height: 100%; filter: drop-shadow(0 0 8px var(--cyan)); }
  .logo-text h1 { font-family: 'Orbitron', sans-serif; font-size: 15px; font-weight: 800; color: var(--cyan); letter-spacing: 3px; text-transform: uppercase; }
  .logo-text p { font-size: 9px; color: var(--muted); letter-spacing: 2px; margin-top: 2px; }
  .status-bar { display: flex; gap: 20px; }
  .status-pill { font-size: 9px; letter-spacing: 1.5px; padding: 5px 12px; border-radius: 20px; border: 1px solid; display: flex; align-items: center; gap: 6px; }
  .status-pill.online { border-color: var(--green); color: var(--green); }
  .status-pill.online::before { content:''; width:6px; height:6px; border-radius:50%; background:var(--green); animation: pulse 2s infinite; }
  @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.3} }

  /* ── Main layout ── */
  main { flex: 1; display: grid; grid-template-columns: 380px 1fr; gap: 0; }

  /* ── Left Panel ── */
  .left-panel {
    background: var(--bg1);
    border-right: 1px solid var(--border);
    padding: 28px 24px;
    display: flex; flex-direction: column; gap: 24px;
    overflow-y: auto;
  }

  .section-label {
    font-size: 9px; letter-spacing: 3px; color: var(--cyan); text-transform: uppercase;
    margin-bottom: 12px; display: flex; align-items: center; gap: 8px;
  }
  .section-label::after { content:''; flex:1; height:1px; background: var(--border); }

  /* Search */
  .search-box { position: relative; }
  .search-box input {
    width: 100%; padding: 13px 16px 13px 44px;
    background: var(--bg2); border: 1px solid var(--border);
    border-radius: 8px; color: var(--text); font-family: inherit; font-size: 13px;
    outline: none; transition: border-color 0.2s, box-shadow 0.2s;
  }
  .search-box input:focus { border-color: var(--cyan); box-shadow: var(--glow); }
  .search-box input::placeholder { color: var(--muted); }
  .search-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: var(--muted); font-size: 16px; }
  
  .predict-btn {
    width: 100%; padding: 14px;
    background: linear-gradient(135deg, rgba(0,200,255,0.15), rgba(0,255,208,0.1));
    border: 1px solid var(--cyan);
    border-radius: 8px; color: var(--cyan);
    font-family: 'Orbitron', sans-serif; font-size: 11px; font-weight: 600;
    letter-spacing: 3px; cursor: pointer; text-transform: uppercase;
    transition: all 0.2s; position: relative; overflow: hidden;
  }
  .predict-btn:hover:not(:disabled) {
    background: rgba(0,200,255,0.2); box-shadow: var(--glow);
    transform: translateY(-1px);
  }
  .predict-btn:disabled { opacity: 0.5; cursor: not-allowed; }
  .predict-btn::after {
    content: ''; position: absolute; top: -50%; left: -60%;
    width: 30%; height: 200%;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent);
    transform: skewX(-20deg);
    animation: shimmer 2.5s infinite;
  }
  @keyframes shimmer { 0%{left:-60%} 100%{left:160%} }

  /* City presets */
  .city-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .city-chip {
    padding: 8px 10px; background: var(--bg2); border: 1px solid var(--border);
    border-radius: 6px; font-size: 10px; color: var(--muted); cursor: pointer;
    text-align: center; letter-spacing: 0.5px; transition: all 0.15s;
  }
  .city-chip:hover { border-color: var(--cyan); color: var(--cyan); background: rgba(0,200,255,0.05); }

  /* Result card */
  .result-card {
    background: var(--bg2); border: 1px solid var(--border);
    border-radius: 12px; padding: 20px; overflow: hidden;
    animation: fadeIn 0.5s ease;
  }
  @keyframes fadeIn { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:none} }

  .risk-badge {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 6px 14px; border-radius: 20px; font-family: 'Orbitron', sans-serif;
    font-size: 10px; font-weight: 700; letter-spacing: 2px;
    margin-bottom: 16px;
  }
  .risk-CRITICAL { background: rgba(255,68,85,0.15); border: 1px solid var(--red); color: var(--red); }
  .risk-HIGH     { background: rgba(255,140,66,0.15); border: 1px solid var(--orange); color: var(--orange); }
  .risk-MODERATE { background: rgba(255,209,102,0.15); border: 1px solid var(--yellow); color: var(--yellow); }
  .risk-LOW      { background: rgba(6,214,160,0.12); border: 1px solid var(--green); color: var(--green); }
  .risk-MINIMAL  { background: rgba(0,200,255,0.08); border: 1px solid var(--cyan); color: var(--cyan); }

  .prob-ring { position: relative; width: 120px; height: 120px; margin: 0 auto 16px; }
  .prob-ring svg { transform: rotate(-90deg); }
  .prob-ring-label {
    position: absolute; inset: 0; display: flex; flex-direction: column;
    align-items: center; justify-content: center;
  }
  .prob-value { font-family: 'Orbitron', sans-serif; font-size: 22px; font-weight: 800; }
  .prob-unit  { font-size: 9px; color: var(--muted); letter-spacing: 1px; }

  .disaster-type {
    text-align: center; font-family: 'Orbitron', sans-serif;
    font-size: 13px; font-weight: 600; letter-spacing: 2px; margin-bottom: 16px;
  }

  .feature-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 14px; }
  .feature-item { background: var(--bg3); border-radius: 6px; padding: 10px; }
  .feature-item .f-label { font-size: 8px; color: var(--muted); letter-spacing: 1.5px; text-transform: uppercase; margin-bottom: 4px; }
  .feature-item .f-value { font-size: 13px; font-weight: 500; }

  .alerts-list { display: flex; flex-direction: column; gap: 6px; }
  .alert-item {
    font-size: 10px; padding: 8px 10px;
    background: rgba(255,68,85,0.06); border-left: 2px solid var(--red);
    border-radius: 0 4px 4px 0; line-height: 1.5;
  }

  /* ── Right Panel (Map) ── */
  .right-panel { position: relative; background: var(--bg0); }
  #map { width: 100%; height: 100%; min-height: 500px; }

  /* Leaflet dark overrides */
  .leaflet-container { background: #030810 !important; font-family: 'IBM Plex Mono', monospace; }
  .leaflet-tile { filter: brightness(0.7) saturate(0.6) hue-rotate(190deg) !important; }

  .map-overlay {
    position: absolute; top: 20px; right: 20px; z-index: 1000;
    background: rgba(5,11,20,0.9); border: 1px solid var(--border);
    border-radius: 8px; padding: 14px 18px; backdrop-filter: blur(10px);
  }
  .map-overlay h3 { font-family: 'Orbitron', sans-serif; font-size: 9px; color: var(--cyan); letter-spacing: 2px; margin-bottom: 10px; }
  .legend-item { display: flex; align-items: center; gap: 8px; font-size: 9px; color: var(--muted); margin-bottom: 5px; }
  .legend-dot { width: 10px; height: 10px; border-radius: 50%; }

  .loading-overlay {
    position: absolute; inset: 0; background: rgba(5,11,20,0.8);
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    z-index: 10; backdrop-filter: blur(4px);
  }
  .loader {
    width: 48px; height: 48px; border: 2px solid var(--border);
    border-top-color: var(--cyan); border-radius: 50%;
    animation: spin 0.8s linear infinite; margin-bottom: 14px;
  }
  @keyframes spin { to { transform: rotate(360deg); } }
  .loader-text { font-size: 10px; color: var(--cyan); letter-spacing: 3px; animation: blink 1.2s infinite; }
  @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.3} }

  .empty-state {
    position: absolute; inset: 0; display: flex; flex-direction: column;
    align-items: center; justify-content: center; gap: 12px; color: var(--muted);
  }
  .empty-state svg { opacity: 0.2; }
  .empty-state p { font-size: 11px; letter-spacing: 2px; opacity: 0.6; }

  .error-msg { background: rgba(255,68,85,0.1); border: 1px solid var(--red); border-radius: 8px; padding: 12px; color: var(--red); font-size: 11px; }

  @media (max-width: 900px) {
    main { grid-template-columns: 1fr; }
    .right-panel { min-height: 360px; }
  }
`;

// ─── Risk colour helper ───────────────────────────────────────────────────────
const RISK_COLORS = {
  CRITICAL: "#ff4455",
  HIGH: "#ff8c42",
  MODERATE: "#ffd166",
  LOW: "#06d6a0",
  MINIMAL: "#00c8ff",
};

const DISASTER_ICONS = {
  Flood: "🌊",
  Cyclone: "🌀",
  Landslide: "⛰️",
  Tsunami: "🌊",
};

// ─── Circular probability ring ────────────────────────────────────────────────
function ProbRing({ prob, riskLevel }) {
  const r = 48;
  const circ = 2 * Math.PI * r;
  const offset = circ - (prob / 100) * circ;
  const color = RISK_COLORS[riskLevel] || "#00c8ff";
  return (
    <div className="prob-ring">
      <svg width="120" height="120" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="7" />
        <circle
          cx="60" cy="60" r={r} fill="none"
          stroke={color} strokeWidth="7"
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 6px ${color})`, transition: "stroke-dashoffset 1s ease" }}
        />
      </svg>
      <div className="prob-ring-label">
        <span className="prob-value" style={{ color }}>{prob}%</span>
        <span className="prob-unit">PROBABILITY</span>
      </div>
    </div>
  );
}

// ─── Map Component (uses Leaflet via CDN) ─────────────────────────────────────
function DisasterMap({ result }) {
  const mapRef = useRef(null);
  const leafletMapRef = useRef(null);
  const markerRef = useRef(null);

  useEffect(() => {
    // Load Leaflet CSS + JS if not already loaded
    if (!window.L) {
      const css = document.createElement("link");
      css.rel = "stylesheet";
      css.href = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";
      document.head.appendChild(css);

      const js = document.createElement("script");
      js.src = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";
      js.onload = () => initMap();
      document.head.appendChild(js);
    } else {
      initMap();
    }

    function initMap() {
      if (leafletMapRef.current) return;
      const L = window.L;
      const map = L.map(mapRef.current, {
        center: [20, 80],
        zoom: 4,
        zoomControl: true,
      });
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap",
      }).addTo(map);
      leafletMapRef.current = map;
    }

    return () => {};
  }, []);

  useEffect(() => {
    if (!result || !window.L) return;
    const L = window.L;
    const map = leafletMapRef.current;
    if (!map) return;

    const { latitude, longitude } = result.features;
    const color = RISK_COLORS[result.risk_level] || "#00c8ff";

    // Remove old marker
    if (markerRef.current) markerRef.current.remove();

    // Custom pulsing marker
    const iconHtml = `
      <div style="position:relative;width:40px;height:40px;">
        <div style="position:absolute;inset:0;border-radius:50%;background:${color};opacity:0.2;animation:pulse 1.5s infinite;"></div>
        <div style="position:absolute;inset:8px;border-radius:50%;background:${color};border:2px solid white;box-shadow:0 0 12px ${color};"></div>
      </div>`;

    const icon = L.divIcon({ html: iconHtml, className: "", iconSize: [40, 40], iconAnchor: [20, 20] });
    const marker = L.marker([latitude, longitude], { icon }).addTo(map);
    marker.bindPopup(`
      <div style="font-family:IBM Plex Mono,monospace;background:#0d1a2e;color:#cce8f4;padding:12px;border-radius:6px;min-width:180px;">
        <div style="font-weight:700;font-size:13px;margin-bottom:6px;">${result.city?.toUpperCase()}</div>
        <div style="font-size:11px;color:${color};font-weight:600;">${result.risk_level} RISK</div>
        <div style="font-size:11px;margin-top:4px;">${DISASTER_ICONS[result.disaster_type] || "⚡"} ${result.disaster_type}</div>
        <div style="font-size:11px;margin-top:4px;">Probability: <b>${result.probability}%</b></div>
      </div>`, { className: "dark-popup" }
    ).openPopup();
    markerRef.current = marker;
    map.flyTo([latitude, longitude], 8, { duration: 1.5 });
  }, [result]);

  return <div id="map" ref={mapRef} />;
}

// ─── Main App ─────────────────────────────────────────────────────────────────
const PRESET_CITIES = ["Mumbai", "Bangkok", "Jakarta", "Miami", "Dhaka", "Kathmandu", "Manila", "Kolkata"];
const API = "http://localhost:8000";

export default function App() {
  const [city, setCity] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const predict = async (cityName) => {
    const target = cityName || city;
    if (!target.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ city: target }),
      });
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const data = await res.json();
      setResult(data);
    } catch (e) {
      setError(e.message || "Failed to connect to backend. Is it running on port 8000?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{STYLE}</style>
      <div className="app">
        {/* Header */}
        <header>
          <div className="logo">
            <div className="logo-icon">
              <svg viewBox="0 0 38 38" fill="none">
                <polygon points="19,3 36,33 2,33" stroke="#00c8ff" strokeWidth="2" fill="rgba(0,200,255,0.08)" />
                <line x1="19" y1="13" x2="19" y2="23" stroke="#00c8ff" strokeWidth="2.5" strokeLinecap="round" />
                <circle cx="19" cy="28" r="1.5" fill="#00c8ff" />
              </svg>
            </div>
            <div className="logo-text">
              <h1>FloodSentinel AI</h1>
              <p>Disaster Early Warning System — v1.0</p>
            </div>
          </div>
          <div className="status-bar">
            <span className="status-pill online">Model Online</span>
          </div>
        </header>

        {/* Main */}
        <main>
          {/* Left */}
          <div className="left-panel">
            {/* Search */}
            <div>
              <div className="section-label">Target Location</div>
              <div className="search-box" style={{ marginBottom: 10 }}>
                <span className="search-icon">⌖</span>
                <input
                  value={city}
                  onChange={e => setCity(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && predict()}
                  placeholder="Enter city name…"
                />
              </div>
              <button className="predict-btn" onClick={() => predict()} disabled={loading || !city.trim()}>
                {loading ? "Analyzing…" : "▶  Run Prediction"}
              </button>
              {error && <div className="error-msg" style={{ marginTop: 10 }}>⚠ {error}</div>}
            </div>

            {/* Presets */}
            <div>
              <div className="section-label">Quick Cities</div>
              <div className="city-grid">
                {PRESET_CITIES.map(c => (
                  <div key={c} className="city-chip" onClick={() => { setCity(c); predict(c); }}>{c}</div>
                ))}
              </div>
            </div>

            {/* Result */}
            {result && !loading && (
              <div>
                <div className="section-label">Analysis Result</div>
                <div className="result-card">
                  <div style={{ textAlign: "center", marginBottom: 8 }}>
                    <div style={{ fontSize: 12, color: "var(--muted)", letterSpacing: 2, marginBottom: 8 }}>
                      {result.city?.toUpperCase()}
                    </div>
                    <span className={`risk-badge risk-${result.risk_level}`}>
                      ◈ {result.risk_level} RISK
                    </span>
                  </div>

                  <ProbRing prob={result.probability} riskLevel={result.risk_level} />

                  <div className="disaster-type" style={{ color: RISK_COLORS[result.risk_level] }}>
                    {DISASTER_ICONS[result.disaster_type] || "⚡"} {result.disaster_type} Warning
                  </div>

                  <div style={{ fontSize: 9, color: "var(--muted)", textAlign: "center", letterSpacing: 1, marginBottom: 14 }}>
                    Confidence: {result.confidence}%
                  </div>

                  <div className="section-label" style={{ fontSize: 8 }}>Sensor Data</div>
                  <div className="feature-grid">
                    {[
                      ["Rainfall", `${result.features.rainfall} mm`],
                      ["River Lvl", `${result.features.river_level} m`],
                      ["Temperature", `${result.features.temperature}°C`],
                      ["Humidity", `${result.features.humidity}%`],
                      ["Elevation", `${result.features.elevation} m`],
                      ["Coords", `${result.features.latitude.toFixed(2)}, ${result.features.longitude.toFixed(2)}`],
                    ].map(([label, val]) => (
                      <div className="feature-item" key={label}>
                        <div className="f-label">{label}</div>
                        <div className="f-value">{val}</div>
                      </div>
                    ))}
                  </div>

                  {result.alerts?.length > 0 && (
                    <>
                      <div className="section-label" style={{ fontSize: 8, marginTop: 12 }}>Alerts</div>
                      <div className="alerts-list">
                        {result.alerts.map((a, i) => <div key={i} className="alert-item">{a}</div>)}
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right — Map */}
          <div className="right-panel">
            {loading && (
              <div className="loading-overlay">
                <div className="loader" />
                <div className="loader-text">RUNNING PREDICTION</div>
              </div>
            )}

            {!result && !loading && (
              <div className="empty-state">
                <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
                  <circle cx="40" cy="40" r="36" stroke="#00c8ff" strokeWidth="1.5" strokeDasharray="4 4" />
                  <polygon points="40,20 58,55 22,55" stroke="#00c8ff" strokeWidth="1.5" fill="none" />
                  <circle cx="40" cy="48" r="2" fill="#00c8ff" />
                  <line x1="40" y1="32" x2="40" y2="44" stroke="#00c8ff" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <p>ENTER A CITY TO BEGIN ANALYSIS</p>
              </div>
            )}

            <DisasterMap result={result} />

            <div className="map-overlay">
              <h3>Risk Legend</h3>
              {Object.entries(RISK_COLORS).map(([level, color]) => (
                <div className="legend-item" key={level}>
                  <div className="legend-dot" style={{ background: color, boxShadow: `0 0 5px ${color}` }} />
                  {level}
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
