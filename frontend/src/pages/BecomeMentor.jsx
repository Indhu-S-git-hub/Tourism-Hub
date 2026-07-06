import { useState } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";

export default function BecomeMentor() {

  const [form, setForm] = useState({
    name:"",
    email:"",
    phone:"",
    city:"",
    languages:"",
    experience:"",
    specialization:"",
    price:"",
    description:"",
    profile_image:""
});

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  // ================= HANDLE INPUT =================

  const handleChange = (e) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value
    });

  };

  // ================= SUBMIT FORM =================

  const handleSubmit = async () => {

    if (
      !form.name ||
      !form.email ||
      !form.city ||
      !form.specialization
    ) {
      alert("Please fill required fields");
      return;
    }

    try {

      setLoading(true);

      const token = localStorage.getItem("token");

      const res = await axios.post(
    "http://127.0.0.1:5000/mentor/register",
        form,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setSuccess(res.data.message || "Application submitted successfully");

      setForm({
        name: "",
        email: "",
        phone: "",
        city: "",
        languages: "",
        experience: "",
        specialization: "",
        price: "",
        about: "",
        image: ""
      });

    } catch (err) {

      console.log(err);
      alert("Failed to submit application");

    } finally {
      setLoading(false);
    }

  };
    return (

    <>
      <Navbar />

      <div
        style={{
          minHeight: "100vh",
          background: "#0f172a",
          color: "white",
          padding: "100px 40px"
        }}
      >

        {/* ================= HERO ================= */}

        <h1
          style={{
            fontSize: "42px",
            color: "#38bdf8",
            marginBottom: "10px"
          }}
        >
          🧭 Become a Travel Mentor
        </h1>

        <p
          style={{
            color: "#cbd5e1",
            marginBottom: "30px",
            maxWidth: "700px"
          }}
        >
          Share your travel knowledge, guide tourists, and earn money by becoming a verified travel mentor.
        </p>

        {success && (
          <div
            style={{
              background: "#16a34a",
              padding: "12px",
              borderRadius: "10px",
              marginBottom: "20px"
            }}
          >
            {success}
          </div>
        )}

        {/* ================= MAIN CONTAINER ================= */}

        <div
          style={{
            display: "flex",
            gap: "40px",
            flexWrap: "wrap"
          }}
        >

          {/* LEFT INFO PANEL */}

          <div
            style={{
              flex: "1",
              minWidth: "300px",
              background: "#1e293b",
              padding: "20px",
              borderRadius: "15px"
            }}
          >

            <h2 style={{ color: "#22c55e" }}>
              Why Become a Mentor?
            </h2>

            <ul style={{ color: "#cbd5e1", lineHeight: "28px" }}>
              <li>💰 Earn money per booking</li>
              <li>🌍 Share your local knowledge</li>
              <li>🧭 Help tourists explore safely</li>
              <li>⭐ Build your reputation</li>
            </ul>

          </div>

          {/* RIGHT FORM START */}

          <div
            style={{
              flex: "2",
              minWidth: "350px",
              background: "#1e293b",
              padding: "25px",
              borderRadius: "15px"
            }}
          >

            <h2 style={{ marginBottom: "20px", color: "#38bdf8" }}>
              Mentor Registration Form
            </h2>
                        {/* ================= FORM FIELDS ================= */}

            <label>Name</label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              style={{
                width: "100%",
                padding: "12px",
                marginBottom: "15px",
                borderRadius: "8px",
                border: "1px solid #334155",
                background: "#0f172a",
                color: "white"
              }}
            />

            <label>Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Enter your email"
              style={{
                width: "100%",
                padding: "12px",
                marginBottom: "15px",
                borderRadius: "8px",
                border: "1px solid #334155",
                background: "#0f172a",
                color: "white"
              }}
            />

            <label>City</label>
            <input
              type="text"
              name="city"
              value={form.city}
              onChange={handleChange}
              placeholder="Your city"
              style={{
                width: "100%",
                padding: "12px",
                marginBottom: "15px",
                borderRadius: "8px",
                border: "1px solid #334155",
                background: "#0f172a",
                color: "white"
              }}
            />

            <label>Specialization</label>
            <select
              name="specialization"
              value={form.specialization}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: "12px",
                marginBottom: "15px",
                borderRadius: "8px",
                border: "1px solid #334155",
                background: "#0f172a",
                color: "white"
              }}
            >
              <option value="">Select</option>
              <option value="Temple Guide">Temple Guide</option>
              <option value="Adventure Guide">Adventure Guide</option>
              <option value="Wildlife Guide">Wildlife Guide</option>
              <option value="Food Guide">Food Guide</option>
              <option value="Photography">Photography</option>
              <option value="Beach Guide">Beach Guide</option>
            </select>

            <label>Experience (Years)</label>
            <input
              type="number"
              name="experience"
              value={form.experience}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: "12px",
                marginBottom: "20px",
                borderRadius: "8px",
                border: "1px solid #334155",
                background: "#0f172a",
                color: "white"
              }}
            />
            <label>Price Per Day (₹)</label>

<input
  type="number"
  name="price"
  value={form.price}
  onChange={handleChange}
  placeholder="800"
  style={{
    width: "100%",
    padding: "12px",
    marginBottom: "15px",
    borderRadius: "8px",
    border: "1px solid #334155",
    background: "#0f172a",
    color: "white"
  }}
/>

            {/* ================= SUBMIT BUTTON ================= */}

            <button
              onClick={handleSubmit}
              style={{
                width: "100%",
                padding: "14px",
                background: "#22c55e",
                border: "none",
                borderRadius: "10px",
                color: "white",
                fontWeight: "bold",
                fontSize: "16px",
                cursor: "pointer"
              }}
            >
              Register as Mentor
            </button>

          </div>
        </div>
      </div>
    </>
  );
}