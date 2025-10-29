import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import "./Login.css";

// *LƯU Ý QUAN TRỌNG: Thay thế "/path/to/your/image.png" bằng đường dẫn ảnh của bạn!

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showForgot, setShowForgot] = useState(false);
  const [token, setToken] = useState("");

  // Kiểm tra token từ URL và chuyển sang form Reset
  useEffect(() => {
    const t = searchParams.get("token");
    if (t) {
      setToken(t);
      setShowForgot(true);
    }
  }, [searchParams]);

  // ==========================
  // Login
  // ==========================
  const handleLogin = async (e) => {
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
        const errorData = await response.json();
        throw new Error(errorData.message || "Invalid email or password");
      }

      const data = await response.json();

      localStorage.setItem("token", data.token);
      localStorage.setItem("email", data.email);
      localStorage.setItem("roles", JSON.stringify(data.roles));

      setMessage("Login successful! Redirecting...");
      setTimeout(() => {
        navigate("/admin/dashboard");
      }, 500);
    } catch (err) {
      setError(err.message);
    }
  };

  // ==========================
  // Send forgot password link
  // ==========================
  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!email) return setError("Please enter your email to reset password.");

    try {
      const response = await fetch("http://localhost:8080/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to send reset email");
      }

      setMessage("Password reset link has been sent to your email!");
    } catch (err) {
      setError(err.message);
    }
  };

  // ==========================
  // Reset password with token
  // ==========================
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!newPassword || !confirmPassword)
      return setError("Please fill in both password fields.");
    if (newPassword !== confirmPassword)
      return setError("Passwords do not match.");

    if (newPassword.length < 6)
      return setError("Password must be at least 6 characters long.");

    try {
      const response = await fetch("http://localhost:8080/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message ||
            "Failed to reset password. Token might be invalid or expired."
        );
      }

      setMessage("Password reset successfully! Redirecting to login...");
      setTimeout(() => {
        setShowForgot(false);
        setToken("");
        setEmail("");
        setNewPassword("");
        setConfirmPassword("");
        navigate("/login");
      }, 2000);
    } catch (err) {
      setError(err.message);
    }
  };

  // ==========================
  // Render Mới - Split Screen
  // ==========================
  return (
    <div className="split-screen-container">
      {/* -------------------------------------
          PHẦN 1: MÀN HÌNH CHÀO MỪNG (LEFT SIDE)
          ------------------------------------- */}
      <div className="left-pane">
        <div className="logo">
          <span className="logo-icon">🎓</span> Khóa Học Việt
        </div>
        <div className="welcome-content">
          <h1>Học tập không giới hạn</h1>
          <p>
            Quản lý các hoạt động và theo dõi tiến độ học tập của bạn trực
            tuyến.
          </p>
          <div className="illustration">
            <img
              src="/path/to/your/image.png"
              alt="Khóa học Việt illustration"
              className="illustration-image"
            />
          </div>
        </div>
        <div className="dots-indicator">
          <span className="dot active"></span>
          <span className="dot"></span>
          <span className="dot"></span>
        </div>
      </div>

      {/* -------------------------------------
          PHẦN 2: FORM CHỨC NĂNG (RIGHT SIDE)
          ------------------------------------- */}
      <div className="right-pane">
        <div className="auth-header">
          {/* Hiển thị nút Sign In/Sign Up chỉ khi ở chế độ Login */}
          {!showForgot && (
            <>
              <button className="mode-button active">Sign In</button>
              <button
                className="mode-button"
                onClick={() => navigate("/register")}
              >
                Sign Up
              </button>
            </>
          )}
        </div>

        <div className="form-wrapper">
          {error && <p className="error-text">{error}</p>}
          {message && <p className="success-text">{message}</p>}

          {/* 1. Form Login */}
          {!showForgot ? (
            <form onSubmit={handleLogin} className="auth-form">
              <h3 className="form-title">Admin Sign In</h3>
              <p className="sub-title">Enter your details to login</p>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                required
                className="input-field"
              />

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                required
                className="input-field"
              />

              <div className="forgot-link" onClick={() => setShowForgot(true)}>
                Forgot Password?
              </div>

              <button type="submit" className="action-btn primary-btn">
                Sign In
              </button>

              <div className="member-status">
                Not a member?{" "}
                <span
                  className="link-text"
                  onClick={() => navigate("/register")}
                >
                  Sign Up Now
                </span>
              </div>
            </form>
          ) : token ? (
            // 2. Form Reset Password (Khi có token từ URL)
            <form onSubmit={handleResetPassword} className="auth-form">
              <h3 className="form-title">Reset Password</h3>
              <p className="sub-title">Enter your new secure password.</p>

              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New Password"
                required
                className="input-field"
              />

              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm New Password"
                required
                className="input-field"
              />

              <button type="submit" className="action-btn primary-btn">
                Reset Password
              </button>

              <div
                className="member-status"
                onClick={() => setShowForgot(false)}
              >
                <span className="link-text">Back to Login</span>
              </div>
            </form>
          ) : (
            // 3. Form Forgot Password (Gửi link)
            <form onSubmit={handleForgotPassword} className="auth-form">
              <h3 className="form-title">Forgot Password</h3>
              <p className="sub-title">
                Enter your email to receive reset link.
              </p>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                required
                className="input-field"
              />

              <button type="submit" className="action-btn primary-btn">
                Send Reset Link
              </button>

              <div
                className="member-status"
                onClick={() => setShowForgot(false)}
              >
                <span className="link-text">Back to Login</span>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
