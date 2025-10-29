import React from "react";
import { NavLink } from "react-router-dom";
import "./TeacherLayout.css";

export default function TeacherSidebar() {
  return (
    <aside className="teacher-sidebar">
      <h3 className="sidebar-title">Menu Giảng dạy</h3>
      <nav className="sidebar-nav">
        <NavLink to="/teacher/dashboard" className="sidebar-link">
          🏠 Dashboard
        </NavLink>
        <NavLink to="/teacher/courses" className="sidebar-link">
          📚 Khóa học
        </NavLink>
        <NavLink to="/teacher/profile" className="sidebar-link">
          👤 Hồ sơ
        </NavLink>
      </nav>
    </aside>
  );
}
