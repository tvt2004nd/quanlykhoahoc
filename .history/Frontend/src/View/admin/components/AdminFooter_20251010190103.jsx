import React from "react";
import "./FooterHeader.css";

export default function AdminFooter() {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="admin-footer">
      <p>
        &copy; {currentYear}{" "}
        <strong>Hệ thống Quản lý Khóa học Trực tuyến</strong> | Bảng điều khiển
        Quản trị
      </p>
      <div className="footer-links">
        <a href="#">Chính sách Riêng tư</a>
        <span className="separator">|</span>
        <a href="#">Điều khoản Dịch vụ</a>
      </div>
    </footer>
  );
}
