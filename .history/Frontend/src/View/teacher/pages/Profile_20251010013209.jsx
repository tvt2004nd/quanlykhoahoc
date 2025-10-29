import React, { useState } from "react";

export default function Profile() {
  const [userInfo, setUserInfo] = useState({
    name: "Giảng viên A",
    email: "teacher@example.com",
    phone: "0900000000",
    introduce: "Tôi có 10 năm kinh nghiệm dạy lập trình...",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleUpdateInfo = (e) => {
    e.preventDefault();
    // Logic gọi API PUT /api/teachers/{tId} (Cập nhật Users và Teachers.introduce)
    setMessage("Cập nhật hồ sơ thành công!");
    setError("");
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError("Mật khẩu mới không khớp!");
      return;
    }
    // Logic gọi API PUT /api/users/{userId}/password
    setMessage("Đổi mật khẩu thành công!");
    setError("");
    setNewPassword("");
    setConfirmPassword("");
  };

  return (
    <div>
      <h1 className="page-title">👤 Hồ sơ Cá nhân & Giới thiệu</h1>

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

      <div className="profile-section">
        <h3>Thông tin Giảng viên</h3>
        <form
          onSubmit={handleUpdateInfo}
          className="modern-auth-form"
          style={{ maxWidth: "600px" }}
        >
          <input
            type="text"
            value={userInfo.name}
            onChange={(e) => setUserInfo({ ...userInfo, name: e.target.value })}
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

          <h4 style={{ marginTop: "20px" }}>Giới thiệu về bản thân</h4>
          <textarea
            value={userInfo.introduce}
            onChange={(e) =>
              setUserInfo({ ...userInfo, introduce: e.target.value })
            }
            placeholder="Giới thiệu về kinh nghiệm, phong cách giảng dạy..."
            rows="5"
            className="modern-input-field"
          />

          <button
            type="submit"
            className="modern-action-btn"
            style={{ width: "200px", backgroundColor: "#2e8b57" }}
          >
            Lưu Thay Đổi
          </button>
        </form>
      </div>

      <div className="profile-section" style={{ marginTop: "30px" }}>
        <h3>Đổi mật khẩu</h3>
        <form
          onSubmit={handleChangePassword}
          className="modern-auth-form"
          style={{ maxWidth: "600px" }}
        >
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
  );
}
