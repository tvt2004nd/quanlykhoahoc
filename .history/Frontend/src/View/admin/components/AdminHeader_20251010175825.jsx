import React from "react";
import { useNavigate } from "react-router-dom";

export default function AdminHeader() {
  const navigate = useNavigate();

  const handleLogout = () => {
    // Xóa token và chuyển hướng về trang chủ
    localStorage.removeItem("token");
    navigate("/"); // Chuyển hướng về trang Đăng nhập
  };

  return (
    <header className="admin-header">
      <div className="header-brand">
        <span className="brand-icon">🚀</span>
        <h1 className="brand-title">Bảng Điều Khiển Admin</h1>
      </div>
      <div className="header-actions">
        <button className="logout-btn" onClick={handleLogout}>
          <span className="icon">🚪</span> Đăng Xuất
        </button>
      </div>
    </header>
  );
}
