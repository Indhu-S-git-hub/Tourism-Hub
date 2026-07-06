import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

export default function Guide() {

  const navigate = useNavigate();

  const [mentors, setMentors] = useState([]);
  const [filteredMentors, setFilteredMentors] = useState([]);

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);

  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = [

    "All",

    "Temple Guide",

    "Adventure Guide",

    "Wildlife Guide",

    "Food Guide",

    "Photography",

    "Beach Guide"

  ];

  useEffect(() => {

    fetchMentors();

  }, []);
  // ================= FETCH ALL MENTORS =================
const fetchMentors = async () => {

  try {

    setLoading(true);

    const res = await axios.get(
      "http://127.0.0.1:5000/mentors"
    );

    const data = Array.isArray(res.data)
      ? res.data
      : [];

    setMentors(data);

    setFilteredMentors(data);

  } catch (error) {

    console.log("Fetch Mentor Error:", error);

    alert("Unable to load mentors.");

  } finally {

    setLoading(false);

  }

};
// ================= SEARCH MENTORS =================
const handleSearch = (value) => {

  setSearch(value);

  const keyword = value.toLowerCase().trim();

  // If search box is empty
  if (keyword === "") {

    if (selectedCategory === "All") {

      setFilteredMentors(mentors);

    } else {

      const filtered = mentors.filter((mentor) =>
        mentor.specialization === selectedCategory
      );

      setFilteredMentors(filtered);
    }

    return;
  }

  const filtered = mentors.filter((mentor) => {

    const name = mentor.name?.toLowerCase() || "";
    const city = mentor.city?.toLowerCase() || "";
    const language = mentor.languages?.toLowerCase() || "";
    const specialization =
      mentor.specialization?.toLowerCase() || "";

    return (

      name.includes(keyword) ||

      city.includes(keyword) ||

      language.includes(keyword) ||

      specialization.includes(keyword)

    );

  });

  setFilteredMentors(filtered);

};
// ================= FILTER BY CATEGORY =================
const handleCategory = (category) => {

  setSelectedCategory(category);

  let filtered = [...mentors];

  // Category Filter
  if (category !== "All") {

    filtered = filtered.filter(
      (mentor) =>
        mentor.specialization === category
    );

  }

  // Search Filter
  if (search.trim() !== "") {

    const keyword = search.toLowerCase();

    filtered = filtered.filter((mentor) => {

      const name = mentor.name?.toLowerCase() || "";
      const city = mentor.city?.toLowerCase() || "";
      const language = mentor.languages?.toLowerCase() || "";
      const specialization =
        mentor.specialization?.toLowerCase() || "";

      return (

        name.includes(keyword) ||

        city.includes(keyword) ||

        language.includes(keyword) ||

        specialization.includes(keyword)

      );

    });

  }

  setFilteredMentors(filtered);

};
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

      {/* ================= HERO ================= */}

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          marginBottom: "40px"
        }}
      >

        <div>

          <h1
            style={{
              fontSize: "42px",
              marginBottom: "10px",
              color: "#38bdf8"
            }}
          >
            🧭 Travel Mentors
          </h1>

          <p
            style={{
              fontSize: "18px",
              color: "#cbd5e1",
              maxWidth: "650px",
              lineHeight: "30px"
            }}
          >
            Discover experienced local mentors who will help you
            explore famous destinations, hidden gems, culture,
            adventure, eco-tourism and much more.
          </p>

        </div>

        <button
          onClick={() => navigate("/become-mentor")}
          style={{
            background: "#22c55e",
            color: "white",
            border: "none",
            padding: "15px 25px",
            borderRadius: "10px",
            fontSize: "16px",
            fontWeight: "bold",
            cursor: "pointer"
          }}
        >
          Become a Mentor
        </button>

      </div>

      {/* ================= SEARCH ================= */}

      <input
        type="text"
        placeholder="🔍 Search by mentor, city, language or specialization..."
        value={search}
        onChange={(e) => handleSearch(e.target.value)}
        style={{
          width: "100%",
          padding: "15px",
          borderRadius: "12px",
          border: "1px solid #334155",
          background: "#1e293b",
          color: "white",
          fontSize: "16px",
          outline: "none",
          marginBottom: "25px"
        }}
      />

      {/* ================= CATEGORY BUTTONS ================= */}

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "12px",
          marginBottom: "35px"
        }}
      >

        {categories.map((category) => (

          <button
            key={category}

            onClick={() => handleCategory(category)}

            style={{
              padding: "10px 18px",
              border: "none",
              borderRadius: "25px",
              cursor: "pointer",
              transition: "0.3s",

              background:
                selectedCategory === category
                  ? "#0ea5e9"
                  : "#1e293b",

              color: "white",

              fontWeight: "600"
            }}
          >
            {category}
          </button>

        ))}

      </div>
            {/* Mentor Cards will come here */}
            {/* ================= LOADING ================= */}

{loading ? (

  <div
    style={{
      textAlign: "center",
      fontSize: "22px",
      padding: "60px"
    }}
  >
    Loading Mentors...
  </div>

) : filteredMentors.length === 0 ? (

  <div
    style={{
      textAlign: "center",
      padding: "60px",
      background: "#1e293b",
      borderRadius: "15px"
    }}
  >
    <h2>No mentors found 😔</h2>

    <p style={{ color: "#94a3b8" }}>
      Try searching with another keyword.
    </p>

  </div>

) : (

  <div
    style={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill,minmax(320px,1fr))",
      gap: "25px"
    }}
  >

    {filteredMentors.map((mentor) => (

      <div
        key={mentor.mentor_id}

        style={{
          background: "#1e293b",
          borderRadius: "18px",
          overflow: "hidden",
          transition: "0.3s",
          cursor: "pointer",
          boxShadow: "0 10px 25px rgba(0,0,0,.25)"
        }}
      >

        {/* IMAGE */}

        <img

          src={
            mentor.profile_image ||

            "/images/default_mentor.jpg"
          }

          alt={mentor.name}

          style={{
            width: "100%",
            height: "220px",
            objectFit: "cover"
          }}
        />

        {/* CONTENT */}

        <div
          style={{
            padding: "18px"
          }}
        >

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center"
            }}
          >

            <h2
              style={{
                margin: 0,
                fontSize: "24px"
              }}
            >
              {mentor.name}
            </h2>

            <span
              style={{
                background: "#16a34a",
                padding: "5px 10px",
                borderRadius: "20px",
                fontSize: "13px"
              }}
            >
              Available
            </span>

          </div>

          <p
            style={{
              color: "#38bdf8",
              marginTop: "8px"
            }}
          >
            📍 {mentor.city}
          </p>

          <p>
            ⭐ {mentor.rating}
          </p>

          <p>
            💼 {mentor.experience} Years Experience
          </p>

          <p>
            🗣 {mentor.languages}
          </p>

          <p>
            🏕 {mentor.specialization}
          </p>

          <p
            style={{
              color: "#22c55e",
              fontWeight: "bold",
              fontSize: "18px"
            }}
          >
            ₹ {mentor.price} / Day
          </p>

          <div
            style={{
              display: "flex",
              gap: "10px",
              marginTop: "20px"
            }}
          >

            <button

              onClick={() =>
                navigate(`/mentor/${mentor.mentor_id}`)
              }

              style={{
                flex: 1,
                background: "#0ea5e9",
                border: "none",
                color: "white",
                padding: "12px",
                borderRadius: "10px",
                cursor: "pointer",
                fontWeight: "bold"
              }}
            >
              View Profile
            </button>

            <button

              onClick={() =>
                navigate(`/book-mentor/${mentor.mentor_id}`)
              }

              style={{
                flex: 1,
                background: "#22c55e",
                border: "none",
                color: "white",
                padding: "12px",
                borderRadius: "10px",
                cursor: "pointer",
                fontWeight: "bold"
              }}
            >
              Book Mentor
            </button>

          </div>

        </div>

      </div>

    ))}

  </div>

)}
    </div>
  </>
);
}
 