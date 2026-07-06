import { useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        height: "70px",
        padding: "0 30px",
        background: "rgba(19, 42, 81, 0.85)",
        backdropFilter: "blur(10px)",
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        zIndex: 1000,
        color: "white",
        boxSizing: "border-box"
      }}
    >
      {/* LOGO */}
      <h1
        style={{
          fontSize: "1.3rem",
          fontWeight: "bold",
          cursor: "pointer",
          margin: 0
        }}
        onClick={() => navigate("/dashboard")}
      >
        Tourism Hub
      </h1>

      {/* MENU */}
      <div
        style={{
          display: "flex",
          gap: "40px",
          alignItems: "center",
          fontSize: "1rem",
          cursor: "pointer"
        }}
      >
        <span onClick={() => navigate("/dashboard")}>Home</span>

        <span onClick={() => navigate("/explore")}>Explore</span>

        <span onClick={() => navigate("/stays")}>Book Stay</span>

       
        <span onClick={() => navigate("/guides")}>Tourism Guide</span>

        <span onClick={() => navigate("/eco")}>ECO Travel</span>

        <span onClick={() => navigate("/profile")}>Profile</span>
      </div>
    </div>
  );
}