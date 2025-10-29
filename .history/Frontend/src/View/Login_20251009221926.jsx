import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import "./Login.css";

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

  // Kiểm tra token từ URL
  useEffect(() => {
    const t = searchParams.get("token");
    if (t) {
      setToken(t);
      setShowForgot(true); // show form reset password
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

      if (!response.ok) throw new Error("Invalid email or password");

      const data = await response.json();

      localStorage.setItem("token", data.token);
      localStorage.setItem("email", data.email);
      localStorage.setItem("roles", JSON.stringify(data.roles));

      navigate("/admin/dashboard");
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

      if (!response.ok) throw new Error("Failed to send reset email");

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

    try {
      const response = await fetch("http://localhost:8080/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      });

      if (!response.ok) throw new Error("Failed to reset password");

      setMessage("Password reset successfully!");
      setTimeout(() => {
        setShowForgot(false);
        setToken("");
        navigate("/login");
      }, 2000);
    } catch (err) {
      setError(err.message);
    }
  };

  // ==========================
  // Render
  // ==========================
  return (
    <div className="login-container">
      <div className="login-box">
        {!showForgot ? (
          <>
            <h2>Admin Login</h2>
            <form onSubmit={handleLogin}>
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
        ) : token ? (
          // form reset password với token
          <>
            <h2>Reset Password</h2>
            <form onSubmit={handleResetPassword}>
              <div className="form-group">
                <label>New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  required
                />
              </div>

              <div className="form-group">
                <label>Confirm Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  required
                />
              </div>

              {error && <p className="error-text">{error}</p>}
              {message && <p className="success-text">{message}</p>}

              <button type="submit" className="btn-login">
                Reset Password
              </button>
            </form>
          </>
        ) : (
          // form gửi link quên mật khẩu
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
