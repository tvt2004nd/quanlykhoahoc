import React from "react";
import "./TeacherLayout.css";

export default function TeacherFooter() {
  return (
    <footer className="teacher-footer">
      <div className="footer-top">
        <p>
          © {new Date().getFullYear()} <strong>KhoaHocViet.com</strong> — Nền
          tảng học trực tuyến hiện đại, kết nối giảng viên và học viên Việt Nam.
        </p>
      </div>
      <div className="footer-bottom">
        <p>Hotline: 1800.6947 | Email: support@khoahocviet.com</p>
      </div>
    </footer>
  );
}
