import React from "react";
import "./FooterHeader.css"; // CSS riêng cho header/footer

export default function AdminHeader() {
  return (
    <header className="admin-header">
      <div className="header-brand">
        <span className="brand-icon">🚀</span>
        <h1 className="brand-title">Bảng Điều Khiển Admin</h1>
      </div>
    </header>
  );
}
