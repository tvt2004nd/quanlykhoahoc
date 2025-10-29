import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css"; // Sử dụng chung style CSS

// Component Chào mừng (bên phải) - Có thể thay đổi nội dung cho phù hợp với Register
const WelcomeNewUserSection = () => (
  <div className="welcome-section">
    {/* Ảnh nền được chèn qua CSS trong .welcome-section */}

    <h2 className="welcome-text">Bắt đầu hành trình của bạn!</h2>
    <p className="welcome-subtext">
      Đăng ký ngay để truy cập hệ thống quản lý học tập độc quyền của Khóa Học
      Việt.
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

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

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
        throw new Error(
          errorData.message || "Đăng ký thất bại. Email có thể đã được sử dụng."
        );
      }

      setMessage("Đăng ký thành công! Đang chuyển đến trang Đăng nhập...");
      setTimeout(() => {
        navigate("/"); // Chuyển sang trang Login
      }, 1500);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    // Sử dụng class modern-split-container để kích hoạt bố cục chia đôi màn hình
    <div className="modern-split-container">
      {/* -------------------------------------
          KHU VỰC FORM (TRÁI)
          ------------------------------------- */}
      <div className="form-pane">
        <h2 className="form-title">Đăng ký Tài khoản</h2>
        <form onSubmit={handleRegister} className="modern-auth-form">
          <p className="sub-title">Tham gia Khóa Học Việt ngay hôm nay</p>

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
              placeholder="Mật khẩu (ít nhất 6 ký tự)"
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
            <span className="modern-link" onClick={() => navigate("/")}>
              Đăng nhập ngay
            </span>
          </p>
        </div>
      </div>

      {/* -------------------------------------
          KHU VỰC CHÀO MỪNG / ẢNH (PHẢI)
          ------------------------------------- */}
      <WelcomeNewUserSection />
    </div>
  );
}

export default Register;
