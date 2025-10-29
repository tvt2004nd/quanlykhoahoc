import React, { useState } from "react";
import StudentSidebar from "../components/StudentSidebar";

export default function Profile() {
  const [userInfo, setUserInfo] = useState({
    name: "Nguyễn Văn A",
    email: "vana@example.com",
    phone: "0901234567",
    birthday: "2000-01-01",
  });
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleUpdateInfo = (e) => {
    e.preventDefault();
    // Logic gọi API PUT /api/users/{userId}
    setMessage("Cập nhật thông tin thành công!");
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError("Mật khẩu mới không khớp!");
      return;
    }
    // Logic gọi API PUT /api/users/{userId}/password
    setMessage("Đổi mật khẩu thành công!");
    setNewPassword("");
    setConfirmPassword("");
  };

  return (
    <div className="student-content-with-sidebar">
      <StudentSidebar />
      <div className="main-content-area-profile">
        <h1 className="page-title">👤 Quản lý Thông tin Cá nhân</h1>

        {error && (
          <p className="error-text" style={{ color: "red" }}>
            {error}
          </p>
        )}
        {message && (
          <p className="success-text" style={{ color: "green" }}>
            {message}
          </p>
        )}

        {/* 1. Form Cập nhật thông tin */}
        <div className="profile-section">
          <h3>Thông tin cơ bản</h3>
          <form onSubmit={handleUpdateInfo} className="modern-auth-form">
            <input
              type="text"
              value={userInfo.name}
              onChange={(e) =>
                setUserInfo({ ...userInfo, name: e.target.value })
              }
              placeholder="Họ và Tên"
              className="modern-input-field"
              required
            />
            <input
              type="email"
              value={userInfo.email}
              readOnly
              disabled
              className="modern-input-field"
            />
            <input
              type="text"
              value={userInfo.phone}
              onChange={(e) =>
                setUserInfo({ ...userInfo, phone: e.target.value })
              }
              placeholder="Số điện thoại"
              className="modern-input-field"
            />
            <input
              type="date"
              value={userInfo.birthday}
              onChange={(e) =>
                setUserInfo({ ...userInfo, birthday: e.target.value })
              }
              className="modern-input-field"
            />
            <button
              type="submit"
              className="modern-action-btn"
              style={{ width: "200px" }}
            >
              Lưu Thay Đổi
            </button>
          </form>
        </div>

        {/* 2. Form Đổi mật khẩu */}
        <div className="profile-section" style={{ marginTop: "30px" }}>
          <h3>Đổi mật khẩu</h3>
          <form onSubmit={handleChangePassword} className="modern-auth-form">
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Mật khẩu mới"
              className="modern-input-field"
              required
            />
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Xác nhận mật khẩu mới"
              className="modern-input-field"
              required
            />
            <button
              type="submit"
              className="modern-action-btn"
              style={{ width: "200px", backgroundColor: "#dc3545" }}
            >
              Đổi Mật khẩu
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
