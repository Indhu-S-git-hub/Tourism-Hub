import { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";

export default function StaysPage() {

  const [stays, setStays] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [price, setPrice] = useState(5000);
  const [minRating, setMinRating] = useState(3);
  const [search, setSearch] = useState("");

  const [selectedStay, setSelectedStay] = useState(null);

  const [checkin, setCheckin] = useState("");
  const [checkout, setCheckout] = useState("");

  const [bookingLoading, setBookingLoading] = useState(false);
  const [availabilityMsg, setAvailabilityMsg] = useState("");

  // ---------------- FETCH STAYS ----------------
  useEffect(() => {

    axios.get("http://127.0.0.1:5000/stays")

      .then(res => {

        setStays(res.data?.data || []);
        setLoading(false);

      })

      .catch(() => {

        setError("Failed to load stays");
        setLoading(false);

      });

  }, []);

  // ---------------- FORMAT AMENITIES ----------------
  const formatAmenities = (amenities) => {

    if (!amenities) return "N/A";

    if (Array.isArray(amenities)) {
      return amenities.join(", ");
    }

    if (typeof amenities === "string") {

      return amenities
        .split(",")
        .map(a => a.trim())
        .join(", ");
    }

    return "N/A";
  };

  // ---------------- FILTERS ----------------
  const filteredStays = stays.filter(s =>

    Number(s.price) <= price &&
    Number(s.rating || 0) >= minRating &&
    s.name.toLowerCase().includes(search.toLowerCase())

  );

  // ---------------- CHECK AVAILABILITY ----------------
  const checkAvailability = async () => {

    if (!checkin || !checkout) {

      setAvailabilityMsg("Select dates first");
      return false;
    }

    try {

      const res = await axios.post(
        "http://127.0.0.1:5000/check-availability",

        {
          stay_id: selectedStay.id,
          check_in: checkin,
          check_out: checkout
        }
      );

      if (res.data.available) {

        setAvailabilityMsg("✅ Available");
        return true;

      } else {

        setAvailabilityMsg("❌ Not available for selected dates");
        return false;
      }

    } catch (err) {

      setAvailabilityMsg("Error checking availability");
      return false;
    }
  };

  // ---------------- BOOK STAY ----------------
  const bookStay = async () => {

    if (!selectedStay) return;

    setBookingLoading(true);

    const available = await checkAvailability();

    if (!available) {

      setBookingLoading(false);
      return;
    }

    try {

      const res = await axios.post(
        "http://127.0.0.1:5000/book-stay",

        {
          stay_id: selectedStay.id,
          check_in: checkin,
          check_out: checkout,
          guests: 1
        }
      );

      alert(res.data.message);

      // ✅ PROFILE UPDATE
      if (res.data.success) {

        const token = localStorage.getItem("token");

        if (token) {

          await axios.post(
            "http://127.0.0.1:5000/update-profile",

            {
              ecoHotels: 1,
              experiences: 1,
              ecoPoints: 10,
              ecoScore: 5
            },

            {
              headers: {
                Authorization: `Bearer ${token}`
              }
            }
          );
        }

        setSelectedStay(null);

        setCheckin("");
        setCheckout("");
        setAvailabilityMsg("");
      }

    } catch (err) {

      alert("Booking failed");
    }

    setBookingLoading(false);
  };

  return (
    <>
      <Navbar />

      <div style={{
        maxWidth: "1200px",
        margin: "0 auto",
        padding: "20px",
        paddingTop: "100px",
        color: "white"
      }}>

        <h1 style={{ fontSize: "2.5rem" }}>
          Book Your Stay 🏨
        </h1>

        {/* FILTER PANEL */}
        <div style={{
          background: "#1e293b",
          padding: "15px",
          borderRadius: "12px",
          display: "flex",
          gap: "15px",
          flexWrap: "wrap",
          marginBottom: "20px"
        }}>

          {/* SEARCH */}
          <div>
            <label>Search Place</label><br />

            <input
              type="text"
              placeholder="Search stays..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}

              style={{
                padding: "6px",
                borderRadius: "6px",
                width: "180px"
              }}
            />
          </div>

          {/* PRICE */}
          <div>
            <label>Max Price: ₹{price}</label><br />

            <input
              type="range"
              min="500"
              max="20000"
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
            />
          </div>

          {/* RATING */}
          <div>
            <label>Min Rating: ⭐{minRating}</label><br />

            <input
              type="range"
              min="0"
              max="5"
              step="0.5"
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value))}
            />
          </div>

        </div>

        {loading && <p>Loading stays...</p>}

        {error && (
          <p style={{ color: "red" }}>
            {error}
          </p>
        )}

        {/* CARDS */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "20px"
        }}>

          {filteredStays.map((s) => (

            <div
              key={s.id}

              style={{
                background: "#1e293b",
                borderRadius: "15px",
                padding: "15px"
              }}
            >

              <img
                src={s.image_url}
                alt={s.name}

                onError={(e) =>
                  e.target.src = "https://via.placeholder.com/300"
                }

                style={{
                  width: "100%",
                  height: "180px",
                  objectFit: "cover",
                  borderRadius: "10px"
                }}
              />

              <h3>{s.name}</h3>

              <p>📍 {s.location}</p>

              <p>
                ⭐ {s.rating || "N/A"} | ₹{s.price}
              </p>

              <button
                onClick={() => setSelectedStay(s)}

                style={{
                  width: "100%",
                  padding: "10px",
                  background: "#06b6d4",
                  border: "none",
                  borderRadius: "10px",
                  color: "white",
                  marginTop: "10px",
                  cursor: "pointer"
                }}
              >
                View Details
              </button>

            </div>
          ))}
        </div>
      </div>

      {/* MODAL */}
      {selectedStay && (

        <div
          onClick={() => setSelectedStay(null)}

          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.75)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 999
          }}
        >

          <div
            onClick={(e) => e.stopPropagation()}

            style={{
              background: "#1e293b",
              borderRadius: "15px",
              width: "750px",
              padding: "20px",
              display: "flex",
              gap: "20px",
              color: "white"
            }}
          >

            <img
              src={selectedStay.image_url}

              onError={(e) =>
                e.target.src = "https://via.placeholder.com/400"
              }

              style={{
                width: "320px",
                height: "240px",
                objectFit: "cover",
                borderRadius: "10px"
              }}
            />

            <div style={{ flex: 1 }}>

              <h2>{selectedStay.name}</h2>

              <p>📍 {selectedStay.location}</p>

              <p>⭐ {selectedStay.rating}</p>

              <p>💰 ₹{selectedStay.price}</p>

              <p>
                🧳 Amenities: {formatAmenities(selectedStay.amenities)}
              </p>

              <div style={{ marginTop: "10px" }}>

                <label>Check-in</label><br />

                <input
                  type="date"
                  value={checkin}
                  onChange={(e) => setCheckin(e.target.value)}
                />

                <br /><br />

                <label>Check-out</label><br />

                <input
                  type="date"
                  value={checkout}
                  onChange={(e) => setCheckout(e.target.value)}
                />

              </div>

              {availabilityMsg && (
                <p>{availabilityMsg}</p>
              )}

              <button
                onClick={bookStay}
                disabled={bookingLoading}

                style={{
                  marginTop: "15px",
                  width: "100%",
                  padding: "10px",
                  background: "#22c55e",
                  border: "none",
                  borderRadius: "10px",
                  color: "white"
                }}
              >
                {bookingLoading
                  ? "Booking..."
                  : "Book Now"}
              </button>

            </div>
          </div>
        </div>
      )}
    </>
  );
}