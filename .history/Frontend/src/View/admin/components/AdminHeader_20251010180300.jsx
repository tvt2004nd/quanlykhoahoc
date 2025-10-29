import React from "react";
import { useNavigate } from "react-router-dom";
import "./FooterHeader.css"; // 👈 THÊM DÒNG NÀY

export default function AdminHeader() {
  // ... (giữ nguyên logic)
  const navigate = useNavigate();
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <header className="admin-header">
      {/* ... (giữ nguyên JSX) */}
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
