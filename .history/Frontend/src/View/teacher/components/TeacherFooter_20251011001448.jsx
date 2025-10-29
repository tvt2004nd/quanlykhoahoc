import React from "react";
import "./TeacherLayout.css";

export default function TeacherFooter() {
  return (
    <footer className="teacher-footer">
      <p>
        © {new Date().getFullYear()} Hệ thống Quản lý Giảng dạy. Thiết kế bởi{" "}
        <strong>EduPortal</strong>
      </p>
    </footer>
  );
}
