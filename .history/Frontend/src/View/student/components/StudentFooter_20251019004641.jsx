// src/View/student/components/StudentFooter.jsx
import React from "react";
import "./StudentFooter.css";

export default function StudentFooter() {
  return (
    <footer className="student-footer">
      <div className="student-footer-content">
        {" "}
        {/* This div will now handle max-width */}
        <p>© 2024 Khoa Học Việt. Tất cả quyền được bảo lưu.</p>
        <div className="student-footer-links">
          <a href="/about">Về chúng tôi</a>
          <a href="/privacy">Chính sách bảo mật</a>
          <a href="/contact">Liên hệ</a>
        </div>
      </div>
    </footer>
  );
}
