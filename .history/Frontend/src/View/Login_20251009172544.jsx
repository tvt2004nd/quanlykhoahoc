import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showForgot, setShowForgot] = useState(false); // 🔁 chuyển giữa login/forgot password
  const navigate = useNavigate();

  // ==============================
  // 🔹 Xử lý đăng nhập
  // ==============================
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      const response = await fetch("http://localhost:8080/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        throw new Error("Invalid email or password");
      }

      const data = await response.json();

      localStorage.setItem("token", data.token);
      localStorage.setItem("email", data.email);
      localStorage.setItem("roles", JSON.stringify(data.roles));

      navigate("/admin/dashboard");
    } catch (err) {
      setError(err.message);
    }
  };

  // ==============================
  // 🔹 Xử lý quên mật khẩu
  // ==============================
  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!email) {
      setError("Please enter your email to reset password.");
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:8080/auth/forgot-password",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        }
      );

      if (!response.ok) throw new Error("Failed to send reset email");

      setMessage("Password reset link has been sent to your email!");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        {!showForgot ? (
          <>
            <h2>Admin Login</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                />
              </div>

              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                />
              </div>

              {error && <p className="error-text">{error}</p>}
              {message && <p className="success-text">{message}</p>}

              <button type="submit" className="btn-login">
                Login
              </button>
            </form>

            <div className="login-footer">
              <p onClick={() => navigate("/register")} className="link-text">
                Don't have an account? Register
              </p>
              <p
                onClick={() => setShowForgot(true)}
                className="link-text"
                style={{ color: "#007bff" }}
              >
                Forgot password?
              </p>
            </div>
          </>
        ) : (
          <>
            <h2>Forgot Password</h2>
            <form onSubmit={handleForgotPassword}>
              <div className="form-group">
                <label>Enter your registered email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                />
              </div>

              {error && <p className="error-text">{error}</p>}
              {message && <p className="success-text">{message}</p>}

              <button type="submit" className="btn-login">
                Send Reset Link
              </button>
            </form>

            <div className="login-footer">
              <p
                onClick={() => setShowForgot(false)}
                className="link-text"
                style={{ color: "#007bff" }}
              >
                Back to Login
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
