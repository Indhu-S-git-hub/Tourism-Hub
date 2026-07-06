import { useState, useEffect } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export default function EcoTravel() {
  const [mode, setMode] = useState("car");
  const [distance, setDistance] = useState(100);
  const [ecoScore, setEcoScore] = useState(0);
  const [ecoData, setEcoData] = useState({});
  const [location, setLocation] = useState(null);

  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [stays, setStays] = useState([]);
  const [showStays, setShowStays] = useState(false);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation([pos.coords.latitude, pos.coords.longitude]);
      },
      () => {
        setLocation([13.0827, 80.2707]);
      }
    );
  }, []);

  useEffect(() => {
    if (start && end) {
      axios
        .get("http://127.0.0.1:5000/eco-live", {
          params: { start, end, mode }
        })
        .then(async (res) => {
          if (!res.data.error) {
            setEcoData(res.data);
            setDistance(res.data.distance);

            // ✅ PROFILE UPDATE
            const token = localStorage.getItem("token");

            if (token) {
              await axios.post(
                "http://127.0.0.1:5000/update-profile",

                {
                  ecoPoints: 5,
                  ecoScore: 3,
                  co2Saved: res.data.carbon < 20 ? 2 : 1
                },

                {
                  headers: {
                    Authorization: `Bearer ${token}`
                  }
                }
              );
            }
          }
        })
        .catch(console.error);

    } else if (location) {

      axios
        .get("http://127.0.0.1:5000/eco-live", {
          params: {
            lat: location[0],
            lon: location[1],
            distance,
            mode
          }
        })
        .then((res) => {
          if (!res.data.error) {
            setEcoData(res.data);
          }
        })
        .catch(console.error);
    }
  }, [location, distance, mode, start, end]);

  useEffect(() => {
    const target = ecoData.eco_score || 0;
    let current = ecoScore;

    const interval = setInterval(() => {
      current = current + (target - current) * 0.1;

      if (Math.abs(target - current) < 1) {
        current = target;
        clearInterval(interval);
      }

      setEcoScore(Math.round(current));
    }, 30);

    return () => clearInterval(interval);
  }, [ecoData]);

  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (ecoScore / 100) * circumference;

  const getAQIColor = () => {
    const aqi = ecoData.aqi || 0;

    if (aqi <= 50) return "#22c55e";
    if (aqi <= 100) return "#f59e0b";

    return "#ef4444";
  };

  const getLevel = () => {
    if (ecoScore >= 75) return "Eco Champion";
    if (ecoScore >= 50) return "Eco Warrior";

    return "Eco Starter";
  };

  const getSuggestion = () => {
    if (!ecoData.aqi) return "Loading...";

    if (ecoData.aqi > 100)
      return "Poor air quality. Avoid travel";

    if (mode === "plane")
      return "Flights produce high emissions";

    if (mode === "car")
      return "Try carpooling";

    if (mode === "train")
      return "Best eco option";

    return "Eco-friendly!";
  };

  const fetchEcoStays = () => {
    axios
      .get("http://127.0.0.1:5000/stays")
      .then((res) => {

        let data = res.data;

        if (!Array.isArray(data)) {
          data = data?.stays || data?.data || [];
        }

        setStays(Array.isArray(data) ? data : []);
        setShowStays(true);
      })
      .catch((err) => {
        console.error(err);
        setStays([]);
        setShowStays(true);
      });
  };

  const ecoTips = [
    "Use reusable water bottles and bags",
    "Choose eco-friendly accommodations",
    "Support local businesses and artisans",
    "Minimize plastic usage",
    "Respect wildlife and natural habitats",
    "Use public transportation when possible"
  ];

  return (
    <div style={styles.page}>
      <Navbar />

      <div style={styles.container}>
        <h1 style={styles.title}>🌿 Eco Travel</h1>

        <p style={styles.subtitle}>
          Travel responsibly, leave a positive impact
        </p>

        <div style={styles.grid2}>

          {/* CARBON */}
          <div style={styles.card}>
            <h3>Carbon Footprint Calculator</h3>

            <div style={styles.modeRow}>
              {["car", "plane", "train"].map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  style={{
                    ...styles.modeBtn,
                    border:
                      mode === m
                        ? "2px solid #22c55e"
                        : "1px solid #334155",

                    background:
                      mode === m
                        ? "#0f172a"
                        : "transparent"
                  }}
                >
                  {m.toUpperCase()}
                </button>
              ))}
            </div>

            <input
              type="range"
              min="10"
              max="1000"
              value={distance}
              disabled={start && end}
              onChange={(e) => setDistance(Number(e.target.value))}
              style={styles.slider}
            />

            <p style={styles.distanceText}>
              Distance: {distance} km
            </p>

            <div style={styles.resultBox}>
              <div style={styles.resultText}>
                {ecoData.carbon || 0} kg CO₂
              </div>
            </div>
          </div>

          {/* SCORE */}
          <div style={styles.card}>
            <h3>Your Eco Score</h3>

            <div style={styles.ecoWrapper}>
              <svg width="140" height="140">
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  stroke="#1e293b"
                  strokeWidth="10"
                  fill="none"
                />

                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  stroke={getAQIColor()}
                  strokeWidth="10"
                  fill="none"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                />

                <text
                  x="50%"
                  y="50%"
                  textAnchor="middle"
                  fill="white"
                  dy="5"
                >
                  {ecoScore}
                </text>
              </svg>

              <span style={styles.levelBtn}>
                {getLevel()}
              </span>

              <p style={styles.aqiText}>
                AQI: {ecoData.aqi || "--"}
              </p>
            </div>
          </div>
        </div>

        {/* ROUTE */}
        <div style={styles.card}>
          <h3>Route Planner</h3>

          <div style={styles.inputRow}>
            <input
              placeholder="Start"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              style={styles.input}
            />

            <input
              placeholder="Destination"
              value={end}
              onChange={(e) => setEnd(e.target.value)}
              style={styles.input}
            />
          </div>

          <p style={styles.routeStatus}>
            {start && end
              ? "Route Mode Active"
              : "Manual Mode Active"}
          </p>
        </div>

        {/* SUGGESTION */}
        <div style={styles.card}>
          <h3>Suggestion</h3>
          <p>{getSuggestion()}</p>
        </div>

        {/* MAP */}
        {location && (
          <div style={styles.mapCard}>
            <MapContainer
              center={location}
              zoom={10}
              style={{ height: "300px" }}
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

              <Marker position={location}>
                <Popup>You are here</Popup>
              </Marker>
            </MapContainer>
          </div>
        )}

      </div>
    </div>
  );
}

const styles = {
  page: {
    background: "#0b1f3a",
    minHeight: "100vh",
    color: "white"
  },

  container: {
    maxWidth: "1200px",
    margin: "auto",
    padding: "40px 20px"
  },

  title: {
    textAlign: "center",
    fontSize: "34px",
    fontWeight: "600"
  },

  subtitle: {
    textAlign: "center",
    color: "#94a3b8",
    marginBottom: "30px"
  },

  grid2: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "30px",
    marginBottom: "20px"
  },

  card: {
    background: "#1e2f4a",
    padding: "24px",
    borderRadius: "18px",
    boxShadow: "0 8px 25px rgba(0,0,0,0.3)",
    marginBottom: "20px"
  },

  modeRow: {
    display: "flex",
    gap: "12px",
    margin: "15px 0"
  },

  modeBtn: {
    flex: 1,
    padding: "12px",
    borderRadius: "12px",
    color: "white",
    cursor: "pointer"
  },

  slider: {
    width: "100%"
  },

  distanceText: {
    color: "#94a3b8",
    marginTop: "10px"
  },

  resultBox: {
    background: "#0b162c",
    padding: "20px",
    borderRadius: "12px",
    marginTop: "15px",
    textAlign: "center"
  },

  resultText: {
    fontSize: "26px",
    fontWeight: "600",
    color: "#22c55e"
  },

  ecoWrapper: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center"
  },

  levelBtn: {
    marginTop: "15px",
    padding: "6px 16px",
    border: "1px solid #334155",
    borderRadius: "20px"
  },

  aqiText: {
    marginTop: "10px",
    color: "#94a3b8"
  },

  inputRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "16px",
    marginTop: "15px"
  },

  input: {
    padding: "12px",
    borderRadius: "10px",
    border: "1px solid #334155",
    background: "#0b162c",
    color: "white"
  },

  routeStatus: {
    marginTop: "12px",
    color: "#22c55e"
  },

  mapCard: {
    marginTop: "25px",
    borderRadius: "18px",
    overflow: "hidden"
  }
};