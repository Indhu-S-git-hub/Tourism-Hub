import { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";
import Explore from "../components/Explore";

export default function ExplorePage() {

  const [places, setPlaces] = useState([]);
  const [filteredPlaces, setFilteredPlaces] = useState([]);
  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedPlace, setSelectedPlace] = useState(null);

  // NEW
  const [savedPlaces, setSavedPlaces] = useState([]);

  // ---------------- IMAGE ----------------
  const getImageURL = (image) => {

    if (!image) {
      return "/images/viewpoint.jpg";
    }

    if (image.startsWith("http")) {
      return image;
    }

    return image;
  };

  // ---------------- FETCH ----------------
  useEffect(() => {

    axios.get("http://127.0.0.1:5000/places")

      .then(res => {

        const data = Array.isArray(res.data)
          ? res.data
          : [];

        setPlaces(data);
        setFilteredPlaces(data);

      })

      .catch(err => console.log(err));

    fetchProfile();

  }, []);

  // ---------------- FETCH PROFILE ----------------
  const fetchProfile = async () => {

    try {

      const token = localStorage.getItem("token");

      if (!token) return;

      const res = await axios.get(
        "http://127.0.0.1:5000/profile",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setSavedPlaces(res.data.savedPlaces || []);

    } catch (err) {

      console.log(err);
    }
  };

  // ---------------- NORMALIZE ----------------
  const normalizeCategory = (cat) => {

    if (!cat) return "";

    cat = cat.toLowerCase();

    if (cat.includes("beach")) return "beach";

    if (cat.includes("temple")) return "temple";

    if (cat.includes("trek")) return "trekking";

    if (cat.includes("eco")) return "eco parks";

    if (cat.includes("museum")) return "museum";

    if (cat.includes("fort")) return "fort";

    return "other";
  };

  // ---------------- FILTER ----------------
  const handleFilter = (filter) => {

    setActiveFilter(filter);

    if (filter === "All") {

      setFilteredPlaces(places);
      return;
    }

    const filtered = places.filter(p =>

      normalizeCategory(p.category)
        === filter.toLowerCase()

    );

    setFilteredPlaces(filtered);
  };

  // ---------------- SAVE PLACE ----------------
  const savePlace = async () => {

    try {

      const token = localStorage.getItem("token");

      if (!token) {

        alert("Please login first");
        return;
      }

      // ALREADY SAVED
      if (savedPlaces.includes(selectedPlace.name)) {

        alert("Place already saved");
        return;
      }

      // SAVE PLACE
      await axios.post(

        "http://127.0.0.1:5000/save-place",

        {
          place: selectedPlace.name
        },

        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      // UPDATE PROFILE
      await axios.post(

        "http://127.0.0.1:5000/update-profile",

        {
          placesVisited: 1,
          experiences: 1,
          ecoPoints: 5,
          ecoScore: 2
        },

        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      // REALTIME UPDATE
      setSavedPlaces((prev) => [
        ...prev,
        selectedPlace.name
      ]);

      alert("✅ Place saved successfully!");

    } catch (err) {

      console.log(err);

      alert("Failed to save place");
    }
  };

  const filters = [
    "All",
    "Beach",
    "Temple",
    "Trekking",
    "Eco Parks",
    "Museum",
    "Fort",
    "Other"
  ];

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

        <h1 style={{
          fontSize: "2.2rem",
          marginBottom: "15px"
        }}>
          Explore Destinations 🌍
        </h1>

        {/* FILTER BAR */}
        <div style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "12px",
          marginBottom: "25px",
          alignItems: "center"
        }}>

          {filters.map((f, i) => (

            <button
              key={i}
              onClick={() => handleFilter(f)}

              style={{
                padding: "10px 18px",
                borderRadius: "25px",
                border: "none",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: "500",
                transition: "0.3s",

                background:
                  activeFilter === f
                    ? "linear-gradient(135deg, #06b6d4, #3b82f6)"
                    : "#334155",

                color: "white",

                boxShadow:
                  activeFilter === f
                    ? "0 6px 18px rgba(6,182,212,0.4)"
                    : "none"
              }}

              onMouseEnter={(e) => {

                if (activeFilter !== f) {
                  e.target.style.background = "#475569";
                }
              }}

              onMouseLeave={(e) => {

                if (activeFilter !== f) {
                  e.target.style.background = "#334155";
                }
              }}
            >
              {f}
            </button>
          ))}
        </div>

        {/* CARDS */}
        <Explore
          places={filteredPlaces}
          onView={(place) => setSelectedPlace(place)}
        />

      </div>

      {/* MODAL */}
      {selectedPlace && (

        <div
          onClick={() => setSelectedPlace(null)}

          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.75)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "20px",
            zIndex: 999
          }}
        >

          <div
            onClick={(e) => e.stopPropagation()}

            style={{
              background: "#1e293b",
              borderRadius: "18px",
              width: "800px",
              maxWidth: "95%",
              display: "flex",
              gap: "20px",
              overflow: "hidden",
              color: "white",
              boxShadow: "0 20px 60px rgba(0,0,0,0.6)"
            }}
          >

            {/* IMAGE */}
            <div style={{ width: "45%" }}>

              <img
                src={getImageURL(selectedPlace.image)}
                alt={selectedPlace.name}

                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover"
                }}
              />
            </div>

            {/* DETAILS */}
            <div style={{
              flex: 1,
              padding: "20px"
            }}>

              <h2>{selectedPlace.name}</h2>

              <p style={{ color: "#93c5fd" }}>
                📍 {selectedPlace.location}
              </p>

              <p>
                ⭐ Rating: {selectedPlace.rating || "N/A"}
              </p>

              <p>
                🏷️ Category: {selectedPlace.category}
              </p>

              <hr style={{
                margin: "12px 0",
                borderColor: "#334155"
              }} />

              {/* ALL FIELDS */}
              <div style={{
                maxHeight: "250px",
                overflowY: "auto",
                paddingRight: "10px"
              }}>

                {Object.entries(selectedPlace)

                  .filter(([key]) =>

                    ![
                      "id",
                      "image",
                      "name",
                      "location",
                      "rating",
                      "category"
                    ].includes(key)
                  )

                  .map(([key, value]) => (

                    <p
                      key={key}

                      style={{
                        fontSize: "14px",
                        marginBottom: "8px",
                        color: "#cbd5e1"
                      }}
                    >

                      <b style={{ color: "white" }}>
                        {key.charAt(0).toUpperCase() + key.slice(1)}:
                      </b>{" "}

                      {value !== null && value !== ""
                        ? String(value)
                        : "N/A"}

                    </p>
                  ))
                }
              </div>

              {/* SAVE BUTTON */}
              <button
                onClick={savePlace}

                disabled={
                  savedPlaces.includes(selectedPlace.name)
                }

                style={{
                  marginTop: "15px",
                  width: "100%",
                  padding: "10px",

                  background:
                    savedPlaces.includes(selectedPlace.name)
                      ? "#64748b"
                      : "#22c55e",

                  border: "none",
                  borderRadius: "10px",
                  color: "white",

                  cursor:
                    savedPlaces.includes(selectedPlace.name)
                      ? "not-allowed"
                      : "pointer",

                  fontWeight: "bold"
                }}
              >
                {savedPlaces.includes(selectedPlace.name)
                  ? "Already Saved"
                  : "Save Place"}
              </button>

              {/* CLOSE */}
              <button
                onClick={() => setSelectedPlace(null)}

                style={{
                  marginTop: "10px",
                  width: "100%",
                  padding: "10px",
                  background: "#ef4444",
                  border: "none",
                  borderRadius: "10px",
                  color: "white",
                  cursor: "pointer",
                  fontWeight: "bold"
                }}
              >
                Close
              </button>

            </div>
          </div>
        </div>
      )}
    </>
  );
}