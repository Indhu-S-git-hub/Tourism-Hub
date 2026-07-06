import { useEffect, useState, useRef } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";

export default function Profile() {

  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // TREE FEATURE
  const [showTreeForm, setShowTreeForm] = useState(false);
  const [stayBookings, setStayBookings] = useState([]);
  const [treeName, setTreeName] = useState("");
  const [treeCount, setTreeCount] = useState(1);
  const [treeLocation, setTreeLocation] = useState("");
  const [treeImage, setTreeImage] = useState(null);

  const fileInputRef = useRef();

  useEffect(() => {

    const token = localStorage.getItem("token");

    if (!token) {
      setLoading(false);
      return;
    }

    axios
      .get("http://127.0.0.1:5000/profile", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      .then((res) => {

        setUser(res.data);
        setLoading(false);
        fetchBookings();

      })
      .catch(() => {

        setUser(null);
        setLoading(false);
        

      });

  }, []);

  const logout = () => {

    localStorage.removeItem("token");
    localStorage.removeItem("name");

    window.location.href = "/login";
  };
  const fetchBookings = async () => {

  try {

    const token = localStorage.getItem("token");

    const res = await axios.get(
      "http://127.0.0.1:5000/my-bookings",
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    setBookings(res.data);

  } catch (err) {

    console.log(err);

  }

};

  // TREE SUBMIT
  const handleTreeSubmit = async () => {

    if (!treeName || !treeLocation || !treeImage) {

      alert("Please fill all details");
      return;
    }

    const token = localStorage.getItem("token");

    const formData = new FormData();

    formData.append("treeName", treeName);

    formData.append("count", parseInt(treeCount));

    formData.append("location", treeLocation);

    formData.append("image", treeImage);

    try {

      await axios.post(
        "http://127.0.0.1:5000/plant-tree",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data"
          }
        }
      );

      setUser((prev) => ({
        ...prev,

        treesPlanted:
          Number(prev.treesPlanted) + Number(treeCount),

        ecoPoints:
          Number(prev.ecoPoints) + (Number(treeCount) * 10)
      }));

      setShowTreeForm(false);

      setTreeName("");
      setTreeCount(1);
      setTreeLocation("");
      setTreeImage(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      alert(`🌳 ${treeCount} Trees Added Successfully`);

    } catch (err) {

      console.log(err);

      alert("Upload failed");
    }
  };

  // REMOVE SAVED PLACE
  const removeSavedPlace = async (placeName) => {

    try {

      const token = localStorage.getItem("token");

      await axios.post(
        "http://127.0.0.1:5000/remove-place",
        {
          place: placeName
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setUser((prev) => ({
        ...prev,
        savedPlaces: prev.savedPlaces.filter(
          (p) => p !== placeName
        )
      }));

      alert("❌ Place removed");

    } catch (err) {

      console.log(err);

      alert("Failed to remove place");
    }
  };

  // ---------------- LOADING ----------------
  if (loading) {

    return (
      <div style={styles.center}>
        Loading profile...
      </div>
    );
  }

  // ---------------- NO USER ----------------
  if (!user) {

    return (
      <div style={styles.center}>
        No user logged in.
      </div>
    );
  }

  return (
    <>
      <Navbar />

      <div style={styles.page}>

        {/* HERO PROFILE */}
        <div style={styles.heroCard}>

          <div style={styles.avatar}>
            {user.name?.charAt(0).toUpperCase()}
          </div>

          <h1 style={styles.name}>{user.name}</h1>

          <p style={styles.email}>{user.email}</p>

          <div style={styles.levelBadge}>
            🌿 Level {user.level} Green Traveler
          </div>

          <div style={styles.travelBadge}>
            ✈️ Eco Explorer Badge
          </div>

          <button onClick={logout} style={styles.logout}>
            Logout
          </button>

        </div>

        {/* EXTRA INFO */}
        <div style={styles.infoGrid}>

          <div style={styles.infoCard}>
            <h3>📅 Joined Date</h3>
            <p>{user.joinedDate || "12 May 2026"}</p>
          </div>

          <div style={styles.infoCard}>
            <h3>⭐ Favorite Category</h3>
            <p>{user.favoriteCategory || "Eco Tourism"}</p>
          </div>

          <div style={styles.infoCard}>
            <h3>📍 Last Visited Place</h3>
            <p>{user.lastVisitedPlace || "Kanyakumari Beach"}</p>
          </div>

        </div>

        {/* ACHIEVEMENT CARD */}
        <div style={styles.achievementCard}>

          <h2>🏆 Achievement</h2>

          <p style={styles.achievementText}>

            You have saved approximately{" "}

            <span style={styles.green}>
              {user.co2Saved}kg CO₂
            </span>{" "}

            and planted{" "}

            <span style={styles.green}>
              {user.treesPlanted} trees
            </span>{" "}

            through sustainable travel.

          </p>

        </div>

        {/* TOP STATS */}
        <div style={styles.statsGrid}>

          <div style={styles.statCard}>
            <h2 style={styles.statNumber}>
              {user.placesVisited}
            </h2>

            <p style={styles.statLabel}>
              Places Visited
            </p>
          </div>

          <div style={styles.statCard}>
            <h2 style={styles.statNumber}>
              {user.experiences}
            </h2>

            <p style={styles.statLabel}>
              Experiences
            </p>
          </div>

          <div style={styles.statCard}>
            <h2 style={styles.statNumber}>
              {user.ecoScore}
            </h2>

            <p style={styles.statLabel}>
              Eco Score
            </p>
          </div>

        </div>

        {/* ECO PROGRESS */}
        <div style={styles.progressCard}>

          <div style={styles.progressTop}>

            <h2>Eco Travel Progress</h2>

            <span>{user.ecoPoints} pts</span>

          </div>

          <div style={styles.progressBar}>

            <div
              style={{
                ...styles.progressFill,
                width: `${Math.min((user.ecoPoints / 150) * 100, 100)}%`
              }}
            />

          </div>

          <p style={styles.progressText}>

            {150 - user.ecoPoints > 0
              ? `${150 - user.ecoPoints} more points to next level`
              : "Maximum level reached 🎉"}

          </p>

        </div>

        {/* IMPACT SECTION */}
        <div style={styles.impactGrid}>

          <div style={styles.impactCard}>

            <div style={styles.icon}>🏨</div>

            <h2>{user.ecoHotels}</h2>

            <p>Eco Hotels</p>

          </div>

          <div style={styles.impactCard}>

            <div style={styles.icon}>🌿</div>

            <h2>{user.co2Saved} kg</h2>

            <p>CO₂ Saved</p>

          </div>

          {/* TREE CARD */}
          <div style={styles.impactCard}>

            <div style={styles.icon}>🌳</div>

            <h2>{user.treesPlanted}</h2>

            <p>Trees Planted</p>

            <button
              style={styles.treeBtn}
              onClick={() => setShowTreeForm(true)}
            >
              + Add Planted Tree
            </button>

          </div>

        </div>
        <div style={styles.savedCard}>

  <h2 style={styles.savedTitle}>
    📖 My Mentor Bookings
  </h2>

  {bookings.length === 0 ? (

    <p style={styles.empty}>
      No mentor bookings yet.
    </p>

  ) : (

    bookings.map((booking) => (

      <div
        key={booking.booking_id}
        style={{
          background:"#1e293b",
          padding:"20px",
          borderRadius:"15px",
          marginBottom:"20px"
        }}
      >

        <h3>{booking.mentor_name}</h3>

        <p>📍 {booking.city}</p>

        <p>📅 {booking.travel_date}</p>

        <p>
          🕒 {booking.start_time} - {booking.end_time}
        </p>

        <p>
          👨‍👩‍👧‍👦 Travellers : {booking.travellers}
        </p>

        <p>
          💰 ₹ {booking.total_price}
        </p>

        <p>
          Status :
          <b> {booking.status}</b>
        </p>

      </div>

    ))

  )}

</div>

        {/* SAVED PLACES */}
        <div style={styles.savedCard}>

          <h2 style={styles.savedTitle}>
            Saved Places
          </h2>

          {user.savedPlaces?.length > 0 ? (

            <div style={styles.savedGrid}>

              {user.savedPlaces.map((place, i) => (

                <div key={i} style={styles.placeCard}>

                  <div>
                    📍 {place}
                  </div>

                  <button
                    style={styles.removeBtn}
                    onClick={() => removeSavedPlace(place)}
                  >
                    Remove
                  </button>

                </div>

              ))}

            </div>

          ) : (

            <p style={styles.empty}>
              No saved places yet
            </p>

          )}

        </div>

      </div>

      {/* POPUP MODAL */}
      {showTreeForm && (

        <div style={styles.modalOverlay}>

          <div style={styles.modalBox}>

            <h2 style={styles.modalTitle}>
              🌳 Add Planted Tree
            </h2>

            <input
              type="text"
              placeholder="Tree Name"
              value={treeName}
              onChange={(e) => setTreeName(e.target.value)}
              style={styles.input}
            />

            <input
              type="number"
              min="1"
              placeholder="How Many Trees"
              value={treeCount}
              onChange={(e) =>
                setTreeCount(Number(e.target.value))
              }
              style={styles.input}
            />

            <input
              type="text"
              placeholder="Location"
              value={treeLocation}
              onChange={(e) => setTreeLocation(e.target.value)}
              style={styles.input}
            />

            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              onChange={(e) =>
                setTreeImage(e.target.files[0])
              }
              style={styles.fileInput}
            />

            {treeImage && (

              <img
                src={URL.createObjectURL(treeImage)}
                alt="preview"
                style={styles.previewImage}
              />

            )}

            <div style={styles.modalButtons}>

              <button
                style={styles.cancelBtn}
                onClick={() => setShowTreeForm(false)}
              >
                Cancel
              </button>

              <button
                style={styles.submitBtn}
                onClick={handleTreeSubmit}
              >
                Upload Tree
              </button>

            </div>

          </div>

        </div>

      )}

    </>
  );
}

/* ---------------- STYLES ---------------- */

const styles = {

  page: {
    minHeight: "100vh",
    padding: "110px 20px 40px",
    background:
      "linear-gradient(to bottom right, #071426, #0f172a, #12243d)",
    color: "white"
  },

  center: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    color: "white",
    fontSize: "22px",
    background: "#0f172a"
  },

  heroCard: {
    maxWidth: "1100px",
    margin: "0 auto",
    background: "rgba(255,255,255,0.08)",
    backdropFilter: "blur(14px)",
    borderRadius: "28px",
    padding: "40px 20px",
    textAlign: "center"
  },

  avatar: {
    width: "100px",
    height: "100px",
    borderRadius: "50%",
    background: "linear-gradient(135deg, #22c55e, #06b6d4)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 20px",
    fontSize: "42px",
    fontWeight: "bold"
  },

  name: {
    fontSize: "38px",
    marginBottom: "10px"
  },

  email: {
    color: "#cbd5e1"
  },

  levelBadge: {
    marginTop: "15px",
    display: "inline-block",
    padding: "10px 22px",
    borderRadius: "30px",
    background: "rgba(34,197,94,0.15)",
    color: "#4ade80"
  },

  travelBadge: {
    marginTop: "15px",
    color: "#38bdf8",
    fontWeight: "600"
  },

  logout: {
    marginTop: "20px",
    padding: "12px 30px",
    borderRadius: "14px",
    border: "none",
    background: "#ef4444",
    color: "white",
    cursor: "pointer"
  },

  infoGrid: {
    maxWidth: "1100px",
    margin: "30px auto",
    display: "grid",
    gridTemplateColumns: "repeat(3,1fr)",
    gap: "20px"
  },

  infoCard: {
    background: "rgba(255,255,255,0.08)",
    padding: "25px",
    borderRadius: "20px",
    textAlign: "center"
  },

  achievementCard: {
    maxWidth: "1100px",
    margin: "0 auto 30px",
    background: "linear-gradient(135deg,#14532d,#065f46)",
    borderRadius: "24px",
    padding: "30px",
    textAlign: "center"
  },

  achievementText: {
    marginTop: "10px",
    color: "#dcfce7",
    fontSize: "18px"
  },

  green: {
    color: "#4ade80",
    fontWeight: "700"
  },

  statsGrid: {
    maxWidth: "1100px",
    margin: "30px auto",
    display: "grid",
    gridTemplateColumns: "repeat(3,1fr)",
    gap: "20px"
  },

  statCard: {
    background: "rgba(255,255,255,0.08)",
    borderRadius: "24px",
    padding: "30px",
    textAlign: "center"
  },

  statNumber: {
    fontSize: "42px",
    color: "#4ade80"
  },

  statLabel: {
    color: "#cbd5e1"
  },

  progressCard: {
    maxWidth: "1100px",
    margin: "30px auto",
    background: "rgba(255,255,255,0.08)",
    borderRadius: "24px",
    padding: "30px"
  },

  progressTop: {
    display: "flex",
    justifyContent: "space-between"
  },

  progressBar: {
    width: "100%",
    height: "18px",
    background: "rgba(255,255,255,0.1)",
    borderRadius: "20px",
    marginTop: "20px",
    overflow: "hidden"
  },

  progressFill: {
    height: "100%",
    background: "linear-gradient(90deg,#22c55e,#06b6d4)"
  },

  progressText: {
    marginTop: "15px",
    color: "#cbd5e1"
  },

  impactGrid: {
    maxWidth: "1100px",
    margin: "0 auto",
    display: "grid",
    gridTemplateColumns: "repeat(3,1fr)",
    gap: "20px"
  },

  impactCard: {
    background: "rgba(255,255,255,0.08)",
    borderRadius: "24px",
    padding: "30px",
    textAlign: "center"
  },

  icon: {
    fontSize: "40px"
  },

  treeBtn: {
    marginTop: "15px",
    padding: "12px",
    borderRadius: "12px",
    border: "none",
    background: "#22c55e",
    color: "white",
    cursor: "pointer"
  },

  savedCard: {
    maxWidth: "1100px",
    margin: "30px auto",
    background: "rgba(255,255,255,0.08)",
    borderRadius: "24px",
    padding: "30px"
  },

  savedTitle: {
    marginBottom: "20px"
  },

  savedGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
    gap: "15px"
  },

  placeCard: {
    background: "rgba(255,255,255,0.06)",
    padding: "18px",
    borderRadius: "16px",
    display: "flex",
    flexDirection: "column",
    gap: "12px"
  },

  removeBtn: {
    padding: "10px",
    borderRadius: "10px",
    border: "none",
    background: "#ef4444",
    color: "white",
    cursor: "pointer",
    fontWeight: "bold"
  },

  empty: {
    color: "#94a3b8"
  },

  modalOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    background: "rgba(0,0,0,0.7)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 999
  },

  modalBox: {
    width: "420px",
    background: "#111827",
    borderRadius: "24px",
    padding: "30px",
    display: "flex",
    flexDirection: "column",
    gap: "15px"
  },

  modalTitle: {
    textAlign: "center"
  },

  input: {
    padding: "12px",
    borderRadius: "12px",
    border: "none",
    background: "rgba(255,255,255,0.1)",
    color: "white"
  },

  fileInput: {
    color: "white"
  },

  previewImage: {
    width: "100%",
    height: "220px",
    objectFit: "cover",
    borderRadius: "14px"
  },

  modalButtons: {
    display: "flex",
    gap: "12px"
  },

  cancelBtn: {
    flex: 1,
    padding: "12px",
    borderRadius: "12px",
    border: "none",
    background: "#374151",
    color: "white",
    cursor: "pointer"
  },

  submitBtn: {
    flex: 1,
    padding: "12px",
    borderRadius: "12px",
    border: "none",
    background: "#06b6d4",
    color: "white",
    cursor: "pointer"
  }

};