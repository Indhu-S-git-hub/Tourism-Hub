import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar";

export default function BookMentor() {

  const navigate = useNavigate();
  const { id } = useParams();

  const [mentor, setMentor] = useState(null);
  const [loading, setLoading] = useState(true);

  const [booking, setBooking] = useState({
    travel_date: "",
    start_time: "",
    end_time: "",
    travellers: 1,
    meeting_point: "",
    special_request: ""
  });

  // ================= FETCH MENTOR =================

  useEffect(() => {

    fetchMentor();

  }, []);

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

  // ================= HANDLE INPUT =================

  const handleChange = (e) => {

    setBooking({

      ...booking,

      [e.target.name]: e.target.value

    });

  };

  // ================= BOOK MENTOR =================

  const handleBooking = async () => {

    const token = localStorage.getItem("token");

    if (!token) {

      alert("Please login first.");

      return;

    }

    if (
      booking.travel_date === "" ||
      booking.start_time === "" ||
      booking.end_time === "" ||
      booking.meeting_point === ""
    ) {

      alert("Please fill all required fields.");

      return;

    }

    try {

      const res = await axios.post(

        "http://127.0.0.1:5000/mentor-book",

        {

          mentor_id: mentor.mentor_id,

          travel_date: booking.travel_date,

          start_time: booking.start_time,

          end_time: booking.end_time,

          travellers: booking.travellers,

          meeting_point: booking.meeting_point,

          special_request: booking.special_request,

          total_price:
            (mentor.price || 800) * booking.travellers

        },

        {

          headers: {

            Authorization: `Bearer ${token}`

          }

        }

      );

      alert(res.data.message);

      navigate("/my-bookings");

    }

    catch (err) {

      console.log(err);

      alert("Booking failed.");

    }

  };

  // ================= LOADING =================

  if (loading) {

    return (

      <>
        <Navbar />

        <div
          style={{
            minHeight: "100vh",
            background: "#0f172a",
            color: "white",
            display: "flex",
            justifyContent: "center",
            alignItems: "center"
          }}
        >

          <h2>Loading Mentor...</h2>

        </div>

      </>

    );

  }

  // ================= NO DATA =================

  if (!mentor) {

    return (

      <>
        <Navbar />

        <div
          style={{
            minHeight: "100vh",
            background: "#0f172a",
            color: "white",
            display: "flex",
            justifyContent: "center",
            alignItems: "center"
          }}
        >

          <h2>Mentor Not Found</h2>

        </div>

      </>

    );

  }

  // ================= PAGE START =================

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

        <h1
          style={{
            fontSize: "40px",
            marginBottom: "30px",
            color: "#38bdf8"
          }}
        >
          📅 Book Travel Mentor
        </h1>

        <div
          style={{
            display: "flex",
            gap: "40px",
            flexWrap: "wrap"
          }}
        >

          {/* LEFT SIDE */}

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
                height: "420px",
                objectFit: "cover",
                borderRadius: "20px"
              }}
            />

            <h2 style={{ marginTop: "20px" }}>
              {mentor.name}
            </h2>

            <p>📍 {mentor.city}</p>

            <p>⭐ {mentor.rating}</p>

            <h3
              style={{
                color: "#22c55e"
              }}
            >
              ₹ {mentor.price || 800} / Day
            </h3>

          </div>

          {/* RIGHT SIDE */}

          <div
          style={{
            flex: "2",
            minWidth: "380px"
            }}
            >
                      <h2
              style={{
                color: "#22c55e",
                marginBottom: "25px"
              }}
            >
              Booking Details
            </h2>

            {/* Travel Date */}

            <label
              style={{
                display: "block",
                marginBottom: "8px",
                fontWeight: "bold"
              }}
            >
              Travel Date
            </label>

            <input
              type="date"
              name="travel_date"
              value={booking.travel_date}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: "12px",
                marginBottom: "20px",
                borderRadius: "10px",
                border: "1px solid #334155",
                background: "#1e293b",
                color: "white"
              }}
            />

            {/* Start Time */}

            <label
              style={{
                display: "block",
                marginBottom: "8px",
                fontWeight: "bold"
              }}
            >
              Start Time
            </label>

            <input
              type="time"
              name="start_time"
              value={booking.start_time}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: "12px",
                marginBottom: "20px",
                borderRadius: "10px",
                border: "1px solid #334155",
                background: "#1e293b",
                color: "white"
              }}
            />

            {/* End Time */}

            <label
              style={{
                display: "block",
                marginBottom: "8px",
                fontWeight: "bold"
              }}
            >
              End Time
            </label>

            <input
              type="time"
              name="end_time"
              value={booking.end_time}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: "12px",
                marginBottom: "20px",
                borderRadius: "10px",
                border: "1px solid #334155",
                background: "#1e293b",
                color: "white"
              }}
            />

            {/* Travellers */}

            <label
              style={{
                display: "block",
                marginBottom: "8px",
                fontWeight: "bold"
              }}
            >
              Number of Travellers
            </label>

            <input
              type="number"
              min="1"
              name="travellers"
              value={booking.travellers}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: "12px",
                marginBottom: "20px",
                borderRadius: "10px",
                border: "1px solid #334155",
                background: "#1e293b",
                color: "white"
              }}
            />

            {/* Meeting Point */}

            <label
              style={{
                display: "block",
                marginBottom: "8px",
                fontWeight: "bold"
              }}
            >
              Meeting Point
            </label>

            <input
              type="text"
              name="meeting_point"
              placeholder="Example: Kanyakumari Bus Stand"
              value={booking.meeting_point}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: "12px",
                marginBottom: "20px",
                borderRadius: "10px",
                border: "1px solid #334155",
                background: "#1e293b",
                color: "white"
              }}
            />

            {/* Special Request */}

            <label
              style={{
                display: "block",
                marginBottom: "8px",
                fontWeight: "bold"
              }}
            >
              Special Request
            </label>

            <textarea
              rows="5"
              name="special_request"
              value={booking.special_request}
              onChange={handleChange}
              placeholder="Any special requirements..."
              style={{
                width: "100%",
                padding: "12px",
                marginBottom: "25px",
                borderRadius: "10px",
                border: "1px solid #334155",
                background: "#1e293b",
                color: "white",
                resize: "none"
              }}
            />

            {/* Booking Summary */}

            <div
              style={{
                background: "#1e293b",
                borderRadius: "15px",
                padding: "20px",
                marginBottom: "30px"
              }}
            >

              <h3
                style={{
                  color: "#38bdf8",
                  marginBottom: "15px"
                }}
              >
                Booking Summary
              </h3>

              <p>
                <strong>Mentor:</strong> {mentor.name}
              </p>

              <p>
                <strong>Price Per Day:</strong>
                ₹ {mentor.price || 800}
              </p>

              <p>
                <strong>Travellers:</strong>
                {" "}
                {booking.travellers}
              </p>

              <hr
                style={{
                  margin: "15px 0",
                  borderColor: "#334155"
                }}
              />

              <h2
                style={{
                  color: "#22c55e"
                }}
              >
                Total :
                ₹ {(mentor.price || 800) * booking.travellers}
              </h2>

            </div>
                        {/* ACTION BUTTONS */}

            <div
              style={{
                display: "flex",
                gap: "15px"
              }}
            >

              <button
                onClick={handleBooking}
                style={{
                  flex: 1,
                  background: "#22c55e",
                  color: "white",
                  border: "none",
                  padding: "15px",
                  borderRadius: "10px",
                  cursor: "pointer",
                  fontSize: "17px",
                  fontWeight: "bold"
                }}
              >
                Confirm Booking
              </button>

              <button
                onClick={() => navigate(-1)}
                style={{
                  flex: 1,
                  background: "#334155",
                  color: "white",
                  border: "none",
                  padding: "15px",
                  borderRadius: "10px",
                  cursor: "pointer",
                  fontSize: "17px",
                  fontWeight: "bold"
                }}
              >
                Cancel
              </button>

            </div>

          </div>

        </div>

      </div>

    </>

  );

}