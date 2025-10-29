import React from "react";
import "./FooterHeader.css"; // 👈 THÊM DÒNG NÀY

export default function AdminFooter() {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="admin-footer">
      {/* ... (giữ nguyên JSX) */}
      <p>
        &copy; {currentYear} **Hệ thống Quản lý Khóa học Trực tuyến** | Bảng
        điều khiển Quản trị
      </p>
      <div className="footer-links">
        <a href="#">Chính sách Riêng tư</a>
        <span className="separator">|</span>
        <a href="#">Điều khoản Dịch vụ</a>
      </div>
    </footer>
  );
}
