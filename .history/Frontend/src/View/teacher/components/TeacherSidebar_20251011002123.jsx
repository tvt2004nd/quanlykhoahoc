import React from "react";
import { NavLink } from "react-router-dom";
import "../layouts/TeacherLayout.css";

export default function TeacherSidebar() {
  return (
    <aside className="teacher-sidebar">
      <div className="sidebar-header">📘 Danh mục</div>
      <nav className="sidebar-nav">
        <NavLink to="/teacher/dashboard" className="sidebar-link">
          🏠 Trang chủ
        </NavLink>
        <NavLink to="/teacher/courses" className="sidebar-link">
          📚 Khóa học của tôi
        </NavLink>
        <NavLink to="/teacher/students" className="sidebar-link">
          👨‍🎓 Học viên
        </NavLink>
        <NavLink to="/teacher/statistics" className="sidebar-link">
          📊 Thống kê
        </NavLink>
        <NavLink to="/teacher/profile" className="sidebar-link">
          👤 Hồ sơ cá nhân
        </NavLink>
      </nav>
    </aside>
  );
}
