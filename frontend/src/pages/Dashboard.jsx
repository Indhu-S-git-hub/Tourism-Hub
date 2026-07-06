import { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";
import Explore from "../components/Explore";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const [places, setPlaces] = useState([]);
  const [stays, setStays] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {
    // ---------------- PLACES ----------------
    axios.get("http://127.0.0.1:5000/places")
      .then(res => setPlaces(res.data))
      .catch(err => console.log("Places API error:", err));

    // ---------------- STAYS ----------------
    axios.get("http://127.0.0.1:5000/stays")
      .then(res => {
        const data = res.data;

        if (Array.isArray(data)) setStays(data);
        else if (Array.isArray(data?.stays)) setStays(data.stays);
        else if (Array.isArray(data?.data)) setStays(data.data);
        else setStays([]);
      })
      .catch(err => {
        console.log("Stays API error:", err);
        setStays([]);
      });
  }, []);

  return (
    <>
      <Navbar />

      {/* HERO SECTION */}
      <div style={{ height: "100vh", position: "relative" }}>

        <div style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          backgroundImage: "url('/bg.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center"
        }} />

        <div style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          background: "rgba(0,0,0,0.5)"
        }} />

        <div style={{
          position: "relative",
          zIndex: 1,
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
          color: "white"
        }}>
          <h1 style={{ fontSize: "3.5rem", fontWeight: "bold" }}>
            Discover Kanniyakumari
          </h1>

          <p style={{ color: "#67e8f9" }}>
            Where three seas meet, and adventures begin
          </p>

          
        </div>
      </div>

      {/* 🌍 POPULAR PLACES */}
      <div style={{ padding: "60px 20px", textAlign: "center" }}>
        <h2>Popular Places 🌍</h2>

        <div style={{
          maxWidth: "1200px",
          margin: "0 auto",
          marginTop: "30px"
        }}>
          <Explore
            places={places.slice(0, 3)}
            onView={() => navigate("/explore")}
          />
        </div>
      </div>

      {/* 🏨 POPULAR STAYS */}
      <div style={{ padding: "60px 20px", textAlign: "center" }}>
        <h2>Popular Stays 🏨</h2>

        <div style={{
          maxWidth: "1200px",
          margin: "0 auto",
          marginTop: "30px"
        }}>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: "30px"
          }}>

            {Array.isArray(stays) && stays.slice(0, 4).map((s) => (
              <div key={s.id}
                style={{
                  background: "rgba(30,41,59,0.8)",
                  borderRadius: "15px",
                  overflow: "hidden",
                  color: "white"
                }}
              >
                <img
                  src={s.image_url || "https://picsum.photos/400/250"}
                  alt={s.name}
                  style={{
                    width: "100%",
                    height: "200px",
                    objectFit: "cover"
                  }}
                />

                <div style={{ padding: "15px" }}>
                  <h3>{s.name}</h3>
                  <p>{s.location}</p>
                  <p>⭐ {s.rating} | ₹{s.price}</p>

                  <button
                    onClick={() => navigate("/stays")}
                    style={{
                      width: "100%",
                      padding: "10px",
                      background: "#06b6d4",
                      border: "none",
                      borderRadius: "10px",
                      color: "white"
                    }}
                  >
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 💬 CUSTOMER REVIEWS (3 CARDS) */}
      <div style={{
        padding: "60px 20px",
        background: "#0A1F44",
        color: "white",
        textAlign: "center"
      }}>
        <h2>What Travelers Say 💬</h2>
        <p style={{ color: "#94a3b8", marginBottom: "30px" }}>
          Real experiences from our community
        </p>

        <div style={{
          maxWidth: "1200px",
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "20px"
        }}>

          {/* CARD 1 */}
          <div style={reviewCard}>
            <p>“Amazing experience! The sunrise at Kanyakumari was breathtaking.”</p>
            <h4 style={{ marginTop: "10px", color: "#67e8f9" }}>Priya Sharma</h4>
          </div>

          {/* CARD 2 */}
          <div style={reviewCard}>
            <p>“Perfect platform for exploring Tamil Nadu's hidden gems.”</p>
            <h4 style={{ marginTop: "10px", color: "#67e8f9" }}>Rajesh Kumar</h4>
          </div>

          {/* CARD 3 */}
          <div style={reviewCard}>
            <p>“Great local experiences and wonderful hospitality!”</p>
            <h4 style={{ marginTop: "10px", color: "#67e8f9" }}>Anita Patel</h4>
          </div>

        </div>
      </div>

      {/* 🌱 ECO TRAVEL SECTION (IMPROVED) */}
      <div style={{
        padding: "60px 20px",
        background: "#0f172a",
        color: "white",
        textAlign: "center"
      }}>
        <h2>Eco Travel 🌱</h2>

        <p style={{
          maxWidth: "850px",
          margin: "20px auto",
          color: "#cbd5e1",
          lineHeight: "1.6"
        }}>
          Our Eco Travel module helps you explore destinations responsibly.
          It tracks carbon emissions, suggests eco-friendly transport modes,
          and promotes sustainable tourism to protect nature for future generations.
        </p>
      </div>

      {/* FOOTER */}
      <div style={{
        background: "#000",
        color: "white",
        textAlign: "center",
        padding: "20px"
      }}>
        © 2026 Tourism Hub | Contact: support@tourism.com
      </div>
    </>
  );
}

// REVIEW CARD STYLE (reuse)
const reviewCard = {
  background: "rgba(30,41,59,0.8)",
  padding: "20px",
  borderRadius: "15px",
  backdropFilter: "blur(10px)",
  boxShadow: "0 10px 25px rgba(0,0,0,0.4)",
  textAlign: "left"
};