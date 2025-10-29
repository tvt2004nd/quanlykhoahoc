import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css"; // SỬ DỤNG CHUNG STYLE CSS ĐỂ ĐỒNG BỘ

// Component Chào mừng dành cho trang Đăng ký
const WelcomeNewUserSection = () => (
  <div className="welcome-section">
    {/*
      Lưu ý: ẢNH NỀN được định nghĩa trong file Login.css
      Nếu bạn muốn ảnh khác cho trang Register, bạn sẽ cần tạo class CSS mới (ví dụ: .register-welcome-section)
      và thay thế class bên dưới.
    */}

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
        navigate("/");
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
        <h2 className="form-title">Tạo Tài khoản</h2>
        <form onSubmit={handleRegister} className="modern-auth-form">
          <p className="sub-title">Tham gia cộng đồng học tập của chúng tôi</p>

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
