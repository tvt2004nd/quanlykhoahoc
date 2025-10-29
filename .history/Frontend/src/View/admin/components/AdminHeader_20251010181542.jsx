import React from "react";
// Loại bỏ useNavigate vì Logout đã chuyển xuống Sidebar
import "./FooterHeader.css";
export default function AdminHeader() {
  // Loại bỏ handleLogout

  return (
    <header className="admin-header">
      <div className="header-brand">
        {/* Giữ icon và tiêu đề Dashboard */}
        <span className="brand-icon">🚀</span>
        <h1 className="brand-title">Bảng Điều Khiển Admin</h1>
      </div>
      {/* Loại bỏ vùng header-actions và nút Đăng Xuất */}
    </header>
  );
}
