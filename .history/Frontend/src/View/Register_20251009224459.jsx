import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css"; // Sử dụng chung file CSS để đồng bộ style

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

      // Xử lý response từ server, bao gồm cả lỗi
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
    // Sử dụng class modern-split-container và form-pane để có style nền
    <div className="modern-split-container single-form-view">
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

      {/* ẨN PHẦN WELCOME: Trang đăng ký không cần phần chia đôi màn hình bên phải */}
      {/* Nếu bạn muốn hiển thị một phần khác: Tạo một component riêng cho Register */}
    </div>
  );
}

export default Register;
