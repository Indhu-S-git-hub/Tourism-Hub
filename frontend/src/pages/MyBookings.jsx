import { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";

export default function MyBookings() {

  const [bookings, setBookings] = useState([]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {

    fetchBookings();

  }, []);

  // ================= FETCH BOOKINGS =================

  const fetchBookings = async () => {

    try {

      const token = localStorage.getItem("token");

      if (!token) {

        alert("Please login first");

        return;

      }

      const res = await axios.get(

        "http://127.0.0.1:5000/my-bookings",

        {

          headers: {

            Authorization: `Bearer ${token}`

          }

        }

      );

      setBookings(

        Array.isArray(res.data)
          ? res.data
          : []

      );

    }

    catch (err) {

      console.log(err);

      alert("Unable to load bookings.");

    }

    finally {

      setLoading(false);

    }

  };

  // ================= CANCEL BOOKING =================

  const cancelBooking = async (bookingId) => {

    const ok = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!ok) return;

    try {

      const token = localStorage.getItem("token");

      await axios.post(

        "http://127.0.0.1:5000/cancel-booking",

        {

          booking_id: bookingId

        },

        {

          headers: {

            Authorization: `Bearer ${token}`

          }

        }

      );

      alert("Booking cancelled successfully.");

      fetchBookings();

    }

    catch (err) {

      console.log(err);

      alert("Unable to cancel booking.");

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

          <h2>Loading Bookings...</h2>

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
            fontSize: "42px",
            color: "#38bdf8",
            marginBottom: "35px"
          }}
        >
          📖 My Mentor Bookings
        </h1>
                {/* ================= NO BOOKINGS ================= */}

        {bookings.length === 0 ? (

          <div
            style={{
              background: "#1e293b",
              padding: "50px",
              borderRadius: "20px",
              textAlign: "center"
            }}
          >

            <h2>No Mentor Bookings Found</h2>

            <p
              style={{
                color: "#94a3b8",
                marginTop: "10px"
              }}
            >
              Book your first travel mentor to explore amazing places.
            </p>

          </div>

        ) : (

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill,minmax(380px,1fr))",
              gap: "25px"
            }}
          >

            {bookings.map((booking) => (

              <div
                key={booking.booking_id}
                style={{
                  background: "#1e293b",
                  borderRadius: "18px",
                  overflow: "hidden",
                  boxShadow: "0 10px 25px rgba(0,0,0,.25)"
                }}
              >

                <img
                  src={
                    booking.image ||
                    "/images/default_mentor.jpg"
                  }
                  alt={booking.mentor_name}
                  style={{
                    width: "100%",
                    height: "220px",
                    objectFit: "cover"
                  }}
                />

                <div
                  style={{
                    padding: "20px"
                  }}
                >

                  <h2
                    style={{
                      marginBottom: "10px"
                    }}
                  >
                    {booking.mentor_name}
                  </h2>

                  <p>📍 {booking.city}</p>

                  <p>
                    📅 {booking.travel_date}
                  </p>

                  <p>
                    🕒 {booking.start_time}
                    {" - "}
                    {booking.end_time}
                  </p>

                  <p>
                    👨‍👩‍👧‍👦 Travellers :
                    {" "}
                    {booking.travellers}
                  </p>

                  <p>
                    📍 Meeting :
                    {" "}
                    {booking.meeting_point}
                  </p>

                  <p>
                    💰 Amount :
                    <strong>
                      {" "}₹ {booking.total_price}
                    </strong>
                  </p>

                  <p>
                    📌 Status :
                    <span
                      style={{
                        color:
                          booking.status === "Confirmed"
                            ? "#22c55e"
                            : "#facc15",
                        fontWeight: "bold"
                      }}
                    >
                      {" "}
                      {booking.status}
                    </span>
                  </p>

                  {booking.special_request && (

                    <div
                      style={{
                        marginTop: "15px",
                        background: "#0f172a",
                        padding: "12px",
                        borderRadius: "10px"
                      }}
                    >

                      <b>Special Request</b>

                      <p
                        style={{
                          color: "#cbd5e1",
                          marginTop: "8px"
                        }}
                      >
                        {booking.special_request}
                      </p>

                    </div>

                  )}
                                    {/* ACTION BUTTONS */}

                  <div
                    style={{
                      display: "flex",
                      gap: "12px",
                      marginTop: "20px"
                    }}
                  >

                    <button
                      onClick={() => cancelBooking(booking.booking_id)}
                      style={{
                        flex: 1,
                        background: "#ef4444",
                        color: "white",
                        border: "none",
                        padding: "12px",
                        borderRadius: "10px",
                        cursor: "pointer",
                        fontWeight: "bold",
                        fontSize: "15px"
                      }}
                    >
                      Cancel Booking
                    </button>

                    <button
                      onClick={fetchBookings}
                      style={{
                        flex: 1,
                        background: "#0ea5e9",
                        color: "white",
                        border: "none",
                        padding: "12px",
                        borderRadius: "10px",
                        cursor: "pointer",
                        fontWeight: "bold",
                        fontSize: "15px"
                      }}
                    >
                      Refresh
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