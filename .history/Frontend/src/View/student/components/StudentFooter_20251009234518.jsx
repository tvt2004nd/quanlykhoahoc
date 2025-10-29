import React from "react";
// Giả định có file StudentFooter.css riêng
// import './StudentFooter.css';
import "./HeaderFooter.css";
export default function StudentFooter() {
  return (
    <footer className="student-footer">
      <div className="footer-content">
        <p>© 2024 Khóa Học Việt. Tất cả quyền được bảo lưu.</p>
        <div className="footer-links">
          <a href="/about">Về chúng tôi</a>
          <a href="/privacy">Chính sách bảo mật</a>
          <a href="/contact">Liên hệ</a>
        </div>
      </div>
    </footer>
  );
}
