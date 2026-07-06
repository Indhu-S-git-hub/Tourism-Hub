import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function Splash() {
  const navigate = useNavigate();

  useEffect(() => {
    setTimeout(() => {
      navigate("/auth");
    }, 3000);
  }, [navigate]);

  const containerStyle = {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "linear-gradient(to bottom, #0A1F44, #123C7A)",
    color: "white",
    fontFamily: "Poppins, sans-serif"
  };

  const contentStyle = {
    textAlign: "center"
  };

  const titleStyle = {
    fontSize: "60px",
    fontWeight: "bold"
  };

  const subtitleStyle = {
    marginTop: "15px",
    fontSize: "18px",
    color: "#00D4FF"
  };

  const loaderStyle = {
    marginTop: "25px",
    display: "flex",
    justifyContent: "center",
    gap: "8px"
  };

  const dotStyle = (delay) => ({
    width: "10px",
    height: "10px",
    backgroundColor: "#00D4FF",
    borderRadius: "50%",
    animation: `bounce 1s infinite`,
    animationDelay: delay
  });

  return (
    <div style={containerStyle}>
      <div style={contentStyle}>
        <h1 style={titleStyle}>Tourism Hub</h1>
        <p style={subtitleStyle}>Explore. Experience. Empower.</p>

        <div style={loaderStyle}>
          <span style={dotStyle("0s")}></span>
          <span style={dotStyle("0.2s")}></span>
          <span style={dotStyle("0.4s")}></span>
        </div>
      </div>

      {/* Animation Keyframes */}
      <style>
        {`
          @keyframes bounce {
            0%, 80%, 100% { transform: translateY(0); }
            40% { transform: translateY(-10px); }
          }
        `}
      </style>
    </div>
  );
}
