import React from "react";
import "./StudentFooter.css"; // Dùng CSS riêng cho Student Footer

export default function StudentFooter() {
  return (
    <footer className="student-footer">
      <div className="footer-content">
        <p>© 2024 Khoa Học Việt. Tất cả quyền được bảo lưu.</p>
        <div className="footer-links">
          <a href="/about">Về chúng tôi</a>
          <a href="/privacy">Chính sách bảo mật</a>
          <a href="/contact">Liên hệ</a>
        </div>
      </div>
    </footer>
  );
}
