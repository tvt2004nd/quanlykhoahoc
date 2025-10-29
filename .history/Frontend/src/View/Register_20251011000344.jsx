import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css"; // Reuse the same CSS for styling consistency

// Component Chào mừng dành cho trang Đăng ký
const WelcomeNewUserSection = () => (
  <div className="welcome-section"> {/* Uses the same styling as Login's welcome section */}
    <h2 className="welcome-text">Bắt đầu hành trình của bạn!</h2>
    <p className="welcome-subtext">
      Đăng ký ngay để truy cập hệ thống quản lý học tập và phát triển bản thân.
    </p>
  </div>
);

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  // ======================================
  // LOGIC RESET FORM KHI THOÁT TRANG (UNMOUNT)
  // ======================================
  useEffect(() => {
    // This effect runs once on mount and returns a cleanup function
    return () => {
      // The cleanup function runs when the component unmounts
      // or right before the effect runs again if its dependencies change (empty array means only unmount)
      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setError("");
      setMessage("");
      // console.log("Form Register đã được reset khi rời trang."); // For debugging
    };
  }, []); // Empty dependency array ensures this runs only on mount and cleanup on unmount

  const handleRegister = async (e) => {
    e.preventDefault();
    setError(""); // Clear previous errors
    setMessage(""); // Clear previous messages

    if (password !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp!");
      return;
    }

    if (password.length < 6) {
      setError("Mật khẩu phải có ít nhất 6 ký tự!");
      return;
    }

    try {
      const res = await fetch("http://localhost:8080/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        // Check for specific error messages from backend, e.g., email already exists
        if (res.status === 409) { // Assuming 409 Conflict for existing email
          throw new Error("Email này đã được sử dụng. Vui lòng đăng nhập hoặc sử dụng email khác.");
        }
        throw new Error(
          errorData.message || "Đăng ký thất bại. Vui lòng thử lại."
        );
      }

      setMessage("Đăng ký thành công! Đang chuyển đến trang Đăng nhập...");
      // Clear form after successful registration
      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setTimeout(() => {
        navigate("/login"); // Navigate to login page
      }, 1500);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="modern-split-container single-form-view"> {/* Add single-form-view class */}
      {/* -------------------------------------
          KHU VỰC FORM (TRÁI)
          ------------------------------------- */}
      <div className="form-pane">
        <h2 className="form-title">Tạo Tài khoản</h2>
        <form
          onSubmit={handleRegister}
          className="modern-auth-form register-form"
        >
          {/* Trường Tên */}
          <div className="input-group">
            <input
              type="text"
              placeholder="Họ và Tên"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="modern-input-field"
            />
          </div>

          {/* Trường Email */}
          <div className="input-group">
            <input
              type="email"
              placeholder="Địa chỉ Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="modern-input-field"
            />
          </div>

          {/* Trường Mật khẩu */}
          <div className="input-group">
            <input
              type="password"
              placeholder="Mật khẩu"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="modern-input-field"
            />
          </div>

          {/* Trường Xác nhận Mật khẩu */}
          <div className="input-group">
            <input
              type="password"
              placeholder="Xác nhận Mật khẩu"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="modern-input-field"
            />
          </div>

          {error && <p className="error-text">{error}</p>}
          {message && <p className="success-text">{message}</p>}

          <button type="submit" className="modern-action-btn">
            Đăng ký
          </button>
        </form>

        <div className="form-footer-links">
          <p>
            Đã có tài khoản?{" "}
            <span className="modern-link" onClick={() => navigate("/login")}>
              Đăng nhập ngay
            </span>
          </p>
        </div>
      </div>

      {/* -------------------------------------
          KHU VỰC CHÀO MỪNG / ẢNH (PHẢI)
          ------------------------------------- */}
      <WelcomeNewUserSection />