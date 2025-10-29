import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function Login() {
  const [mode, setMode] = useState("login"); // login | forgot | reset
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState(null);

  // Kiểm tra token từ URL -> nếu có thì hiển thị form reset
  useEffect(() => {
    const urlToken = new URLSearchParams(window.location.search).get("token");
    if (urlToken) {
      setToken(urlToken);
      setMode("reset");
    }
  }, []);

  // ✅ Xử lý login
  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8080/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (res.ok) {
        localStorage.setItem("token", data.token);
        setMessage("✅ Login successful! Redirecting...");
        setTimeout(() => (window.location.href = "/admin"), 1200);
      } else {
        setMessage(data.message || "❌ Invalid email or password.");
      }
    } catch (err) {
      setMessage("⚠️ Server error, please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Xử lý quên mật khẩu
  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8080/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (res.ok) {
        setMessage("✅ Reset link sent! Check your email.");
        setTimeout(() => setMode("login"), 1500);
      } else {
        setMessage(data.message || "❌ Email not found.");
      }
    } catch (err) {
      setMessage("⚠️ Server error, please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Xử lý đặt lại mật khẩu
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8080/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      });
      const data = await res.json();

      if (res.ok) {
        setMessage("✅ Password reset successful! Redirecting...");
        setTimeout(() => (window.location.href = "/login"), 1500);
      } else {
        setMessage(data.message || "❌ Invalid or expired token.");
      }
    } catch (err) {
      setMessage("⚠️ Server error, please try again.");
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // 🎨 Giao diện + hiệu ứng
  // =========================
  return (
    <div
      style={{
        maxWidth: "400px",
        margin: "60px auto",
        padding: "30px",
        borderRadius: "16px",
        background: "#fdfdfd",
        boxShadow: "0 0 15px rgba(0,0,0,0.1)",
        fontFamily: "Segoe UI, sans-serif",
      }}
    >
      <AnimatePresence mode="wait">
        {mode === "login" && (
          <motion.div
            key="login"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            transition={{ duration: 0.3 }}
          >
            <h2 style={titleStyle}>Login</h2>
            <form onSubmit={handleLogin}>
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={inputStyle}
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={inputStyle}
              />
              <button type="submit" style={buttonStyle} disabled={loading}>
                {loading ? "Logging in..." : "Login"}
              </button>
            </form>
            <p
              style={linkStyle}
              onClick={() => {
                setMode("forgot");
                setMessage("");
              }}
            >
              Forgot Password?
            </p>
          </motion.div>
        )}

        {mode === "forgot" && (
          <motion.div
            key="forgot"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            transition={{ duration: 0.3 }}
          >
            <h2 style={titleStyle}>Forgot Password</h2>
            <form onSubmit={handleForgotPassword}>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={inputStyle}
              />
              <button type="submit" style={buttonStyle} disabled={loading}>
                {loading ? "Sending..." : "Send Reset Link"}
              </button>
            </form>
            <p
              style={linkStyle}
              onClick={() => {
                setMode("login");
                setMessage("");
              }}
            >
              ← Back to Login
            </p>
          </motion.div>
        )}

        {mode === "reset" && (
          <motion.div
            key="reset"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            transition={{ duration: 0.3 }}
          >
            <h2 style={titleStyle}>Reset Password</h2>
            <form onSubmit={handleResetPassword}>
              <input
                type="password"
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                style={inputStyle}
              />
              <button type="submit" style={buttonStyle} disabled={loading}>
                {loading ? "Resetting..." : "Reset Password"}
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {message && (
        <motion.p
          style={{
            marginTop: "18px",
            textAlign: "center",
            color: message.startsWith("✅") ? "green" : "#cc0000",
            fontWeight: 500,
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {message}
        </motion.p>
      )}
    </div>
  );
}
