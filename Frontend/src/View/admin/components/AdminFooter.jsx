import React from "react";
import "./FooterHeader.css"; // Keep original CSS file name for now, update classes inside

export default function AdminFooter() {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="admin-admin-footer">
      {" "}
      {/* Prefix added */}
      <p>
        &copy; {currentYear}{" "}
        <strong>Hệ thống Quản lý Khóa học Trực tuyến</strong> | Bảng điều khiển
        Quản trị
      </p>
      <div className="admin-footer-links">
        {" "}
        {/* Prefix added */}
        <a href="#">Chính sách Riêng tư</a>
        <span className="admin-separator">|</span> {/* Prefix added */}
        <a href="#">Điều khoản Dịch vụ</a>
      </div>
    </footer>
  );
}
