import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar";

export default function MentorDetails() {

  const { id } = useParams();

  const navigate = useNavigate();

  const [mentor, setMentor] = useState(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {

    fetchMentor();

  }, [id]);

  const fetchMentor = async () => {

    try {

      const res = await axios.get(
        `http://127.0.0.1:5000/mentors/${id}`
      );

      setMentor(res.data);

    } catch (err) {

      console.log(err);

      alert("Unable to load mentor.");

    } finally {

      setLoading(false);

    }

  };
    if (loading) {

    return (

      <>
        <Navbar />

        <div
          style={{
            paddingTop: "120px",
            textAlign: "center",
            color: "white",
            background: "#0f172a",
            minHeight: "100vh"
          }}
        >
          <h2>Loading Mentor...</h2>
        </div>

      </>

    );

  }

  if (!mentor) {

    return (

      <>
        <Navbar />

        <div
          style={{
            paddingTop: "120px",
            textAlign: "center",
            color: "white",
            background: "#0f172a",
            minHeight: "100vh"
          }}
        >
          <h2>Mentor not found</h2>
        </div>

      </>

    );

  }
    return (
    <>
      <Navbar />

      <div
        style={{
          minHeight: "100vh",
          background: "#0f172a",
          color: "white",
          padding: "100px 40px 40px"
        }}
      >

        {/* HEADER */}

        <div
          style={{
            display: "flex",
            gap: "40px",
            flexWrap: "wrap",
            alignItems: "flex-start"
          }}
        >

          {/* IMAGE */}

          <div
            style={{
              flex: "1",
              minWidth: "320px"
            }}
          >

            <img
              src={mentor.image || "/images/default_mentor.jpg"}
              alt={mentor.name}
              style={{
                width: "100%",
                height: "450px",
                objectFit: "cover",
                borderRadius: "20px",
                boxShadow: "0 15px 35px rgba(0,0,0,0.4)"
              }}
            />

          </div>

          {/* DETAILS */}

          <div
            style={{
              flex: "2",
              minWidth: "350px"
            }}
          >

            <h1
              style={{
                fontSize: "42px",
                marginBottom: "15px",
                color: "#38bdf8"
              }}
            >
              {mentor.name}
            </h1>

            <p
              style={{
                fontSize: "20px",
                marginBottom: "12px"
              }}
            >
              📍 {mentor.city}
            </p>

            <p
              style={{
                fontSize: "20px",
                marginBottom: "12px"
              }}
            >
              ⭐ {mentor.rating}
            </p>

            <p
              style={{
                lineHeight: "30px",
                color: "#cbd5e1",
                fontSize: "17px"
              }}
            >
              {mentor.description}
            </p>

            <div
              style={{
                marginTop: "30px",
                padding: "20px",
                background: "#1e293b",
                borderRadius: "15px"
              }}
            >

              <h3
                style={{
                  marginBottom: "15px",
                  color: "#22c55e"
                }}
              >
                💡 Travel Tips
              </h3>

              <p
                style={{
                  lineHeight: "28px",
                  color: "#cbd5e1"
                }}
              >
                {mentor.tips}
              </p>

            </div>

          </div>

        </div>
                {/* ================= EXTRA INFORMATION ================= */}

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))",
            gap: "20px",
            marginTop: "35px"
          }}
        >

          <div
            style={{
              background: "#1e293b",
              padding: "20px",
              borderRadius: "15px"
            }}
          >
            <h3 style={{ color: "#38bdf8" }}>💰 Price</h3>

            <p style={{ fontSize: "22px", fontWeight: "bold" }}>
              ₹ {mentor.price || 800} / Day
            </p>
          </div>

          <div
            style={{
              background: "#1e293b",
              padding: "20px",
              borderRadius: "15px"
            }}
          >
            <h3 style={{ color: "#38bdf8" }}>🌍 Languages</h3>

            <p>
              {mentor.languages || "Tamil, English"}
            </p>
          </div>

          <div
            style={{
              background: "#1e293b",
              padding: "20px",
              borderRadius: "15px"
            }}
          >
            <h3 style={{ color: "#38bdf8" }}>💼 Experience</h3>

            <p>
              {mentor.experience || 5} Years
            </p>
          </div>

          <div
            style={{
              background: "#1e293b",
              padding: "20px",
              borderRadius: "15px"
            }}
          >
            <h3 style={{ color: "#38bdf8" }}>📞 Contact</h3>

            <p>
              {mentor.phone || "+91 9876543210"}
            </p>

            <p>
              {mentor.email || "mentor@example.com"}
            </p>
          </div>

        </div>

        {/* ================= BUTTONS ================= */}

        <div
          style={{
            display: "flex",
            gap: "20px",
            marginTop: "40px",
            flexWrap: "wrap"
          }}
        >

          <button
            onClick={() => navigate(`/book-mentor/${mentor.mentor_id}`)}
            style={{
              background: "#22c55e",
              color: "white",
              border: "none",
              padding: "15px 30px",
              borderRadius: "10px",
              cursor: "pointer",
              fontSize: "16px",
              fontWeight: "bold"
            }}
          >
            📅 Book Mentor
          </button>

          <button
            onClick={() => navigate("/guides")}
            style={{
              background: "#334155",
              color: "white",
              border: "none",
              padding: "15px 30px",
              borderRadius: "10px",
              cursor: "pointer",
              fontSize: "16px",
              fontWeight: "bold"
            }}
          >
            ⬅ Back to Mentors
          </button>

        </div>

      </div>
    </>
  );
}