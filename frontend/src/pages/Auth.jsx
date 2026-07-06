import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const navigate = useNavigate();

  const handleSubmit = async () => {
    if (!form.email || !form.password || (!isLogin && !form.name)) {
      alert("Please fill all fields");
      return;
    }

    try {
      const url = isLogin
        ? "http://127.0.0.1:5000/login"
        : "http://127.0.0.1:5000/signup";

      const res = await axios.post(url, form);

      if (res.data.status === "success") {

        // ✅ IMPORTANT FIX: STORE JWT TOKEN
        if (res.data.token) {
          localStorage.setItem("token", res.data.token);
          localStorage.setItem("email", form.email);
        }

        // optional fallback name (for UI only)
        localStorage.setItem("name", form.name);

        navigate("/dashboard");
      } else {
        alert(res.data.message || "Login failed");
      }
    } catch {
      alert("Server error");
    }
  };

  // 🔥 YOUR CSS (UNCHANGED)
  const container = {
    height: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "linear-gradient(to bottom, #0A1F44, #123C7A)",
    fontFamily: "Poppins, sans-serif",
    color: "white"
  };

  const card = {
    width: "380px",
    padding: "30px",
    borderRadius: "18px",
    background: "rgba(255,255,255,0.08)",
    backdropFilter: "blur(25px)",
    border: "1px solid rgba(255,255,255,0.15)"
  };

  const title = {
    textAlign: "center",
    fontSize: "32px",
    fontWeight: "bold"
  };

  const subtitle = {
    textAlign: "center",
    color: "#5CE1E6",
    marginBottom: "25px",
    marginTop: "5px"
  };

  const label = {
    fontSize: "14px",
    marginBottom: "5px"
  };

  const inputBox = {
    display: "flex",
    alignItems: "center",
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.2)",
    borderRadius: "12px",
    padding: "10px",
    marginBottom: "15px"
  };

  const input = {
    flex: 1,
    background: "transparent",
    border: "none",
    outline: "none",
    color: "white",
    fontSize: "14px"
  };

  const row = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontSize: "13px",
    marginBottom: "15px"
  };

  const button = {
    width: "100%",
    padding: "12px",
    borderRadius: "12px",
    border: "none",
    background: "linear-gradient(to right, #1E4FA3, #123C7A)",
    color: "white",
    fontWeight: "bold",
    cursor: "pointer",
    marginBottom: "15px"
  };

  const googleBtn = {
    width: "100%",
    padding: "12px",
    borderRadius: "12px",
    border: "1px solid rgba(255,255,255,0.3)",
    background: "transparent",
    color: "white",
    cursor: "pointer"
  };

  const link = {
    textAlign: "center",
    marginTop: "15px",
    fontSize: "14px"
  };

  return (
    <div style={container}>
      <div style={card}>
        <h2 style={title}>Welcome Back</h2>
        <p style={subtitle}>Login to Tourism Hub</p>

        {!isLogin && (
          <>
            <div style={label}>Name</div>
            <div style={inputBox}>
              <input
                style={input}
                placeholder="Enter your name"
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
              />
            </div>
          </>
        )}

        <div style={label}>Email / Phone</div>
        <div style={inputBox}>
          <span style={{ marginRight: "8px" }}>📧</span>
          <input
            style={input}
            value={form.email}
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
          />
        </div>

        <div style={label}>Password</div>
        <div style={inputBox}>
          <span style={{ marginRight: "8px" }}>🔒</span>
          <input
            type={showPassword ? "text" : "password"}
            style={input}
            value={form.password}
            onChange={(e) =>
              setForm({ ...form, password: e.target.value })
            }
          />
          <span onClick={() => setShowPassword(!showPassword)}>
            👁
          </span>
        </div>

        {isLogin && (
          <div style={row}>
            <label>
              <input type="checkbox" /> Remember me
            </label>
            <span style={{ color: "#5CE1E6" }}>
              Forgot Password?
            </span>
          </div>
        )}

        <button style={button} onClick={handleSubmit}>
          {isLogin ? "Login" : "Sign Up"}
        </button>

        <button style={googleBtn}>G Login with Google</button>

        <p style={link}>
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <span onClick={() => setIsLogin(!isLogin)}>
            {isLogin ? "Sign Up" : "Login"}
          </span>
        </p>
      </div>
    </div>
  );
}