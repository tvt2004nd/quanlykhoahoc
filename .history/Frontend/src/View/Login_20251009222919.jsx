import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import "./Login.css";

// Bạn có thể sử dụng một component riêng cho hình ảnh/chào mừng
const WelcomeBackSection = () => (
  <div className="welcome-section">
    {/* Đây là nơi bạn có thể đặt ảnh nền hoặc một hình minh họa */}
    {/* Ví dụ: Nếu bạn muốn ảnh nền, bạn sẽ đặt nó trong CSS cho .welcome-section */}
    {/* Hoặc, nếu muốn một ảnh cụ thể: */}
    {/* <img src="/images/welcome-bg.jpg" alt="Welcome background" className="welcome-image" /> */}

    <h2 className="welcome-text">Welcome Back!</h2>
    <p className="welcome-subtext">We're glad to see you again.</p>
  </div>
);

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

  useEffect(() => {
    const t = searchParams.get("token");
    if (t) {
      setToken(t);
      setShowForgot(true);
    }
  }, [searchParams]);

  // Các hàm handleLogin, handleForgotPassword, handleResetPassword giữ nguyên
  // ... (Không thay đổi phần này so với các phiên bản trước) ...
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

  return (
    <div className="modern-split-container">
      {/* LEFT SIDE: FORM */}
      <div className="form-pane">
        {!showForgot ? (
          <>
            <h2 className="form-title">Login</h2>
            <form onSubmit={handleLogin} className="modern-auth-form">
              <div className="input-group">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  required
                  className="modern-input-field"
                />
              </div>

              <div className="input-group">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  required
                  className="modern-input-field"
                />
              </div>

              {error && <p className="error-text">{error}</p>}
              {message && <p className="success-text">{message}</p>}

              <button type="submit" className="modern-action-btn">
                Login
              </button>
            </form>

            <div className="form-footer-links">
              <p>
                Don't have an account?{" "}
                <span
                  className="modern-link"
                  onClick={() => navigate("/register")}
                >
                  Sign Up
                </span>
              </p>
              <p>
                <span
                  className="modern-link"
                  onClick={() => setShowForgot(true)}
                >
                  Forgot password?
                </span>
              </p>
            </div>
          </>
        ) : token ? (
          // Reset Password Form
          <>
            <h2 className="form-title">Reset Password</h2>
            <form onSubmit={handleResetPassword} className="modern-auth-form">
              <div className="input-group">
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New Password"
                  required
                  className="modern-input-field"
                />
              </div>

              <div className="input-group">
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm New Password"
                  required
                  className="modern-input-field"
                />
              </div>

              {error && <p className="error-text">{error}</p>}
              {message && <p className="success-text">{message}</p>}

              <button type="submit" className="modern-action-btn">
                Reset Password
              </button>
            </form>
            <div className="form-footer-links">
              <span
                className="modern-link"
                onClick={() => setShowForgot(false)}
              >
                Back to Login
              </span>
            </div>
          </>
        ) : (
          // Forgot Password Form (Send link)
          <>
            <h2 className="form-title">Forgot Password</h2>
            <form onSubmit={handleForgotPassword} className="modern-auth-form">
              <div className="input-group">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your registered email"
                  required
                  className="modern-input-field"
                />
              </div>

              {error && <p className="error-text">{error}</p>}
              {message && <p className="success-text">{message}</p>}

              <button type="submit" className="modern-action-btn">
                Send Reset Link
              </button>
            </form>
            <div className="form-footer-links">
              <span
                className="modern-link"
                onClick={() => setShowForgot(false)}
              >
                Back to Login
              </span>
            </div>
          </>
        )}
      </div>

      {/* RIGHT SIDE: WELCOME / IMAGE */}
      <WelcomeBackSection />
    </div>
  );
}
