import React from "react";
import "./FooterHeader.css"; // Keep original CSS file name for now, update classes inside

export default function AdminHeader() {
  return (
    <header className="admin-admin-header">
      {" "}
      {/* Prefix added */}
      <div className="admin-header-brand">
        {" "}
        {/* Prefix added */}
        <span className="admin-brand-icon">🚀</span> {/* Prefix added */}
        <h1 className="admin-brand-title">Bảng Điều Khiển Admin</h1>{" "}
        {/* Prefix added */}
      </div>
      {/* Bạn có thể thêm user avatar / search / actions ở đây nếu muốn */}
    </header>
  );
}
