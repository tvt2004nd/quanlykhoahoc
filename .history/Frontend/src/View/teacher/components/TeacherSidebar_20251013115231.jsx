import React from "react";
import { NavLink } from "react-router-dom";
// Assuming you're using Lucide icons or similar for consistency
import { Home, BookOpen, Users, BarChart2, UserCircle } from "lucide-react";
import "./TeacherSidebar.css"; // Ensure this CSS is imported

export default function TeacherSidebar() {
  return (
    <aside className="teacher-sidebar">
      <div className="sidebar-header">Danh mục</div>{" "}
      {/* No emoji in header, let icons handle it */}
      <nav className="sidebar-nav">
        <NavLink to="/teacher/dashboard" className="sidebar-link">
          <Home size={18} /> Trang chủ
        </NavLink>
        <NavLink to="/teacher/courses" className="sidebar-link">
          <BookOpen size={18} /> Khóa học của tôi
        </NavLink>
        <NavLink to="/teacher/students" className="sidebar-link">
          <Users size={18} /> Học viên
        </NavLink>
        <NavLink to="/teacher/statistics" className="sidebar-link">
          <BarChart2 size={18} /> Thống kê
        </NavLink>
        <NavLink to="/teacher/profile" className="sidebar-link">
          <UserCircle size={18} /> Hồ sơ cá nhân
        </NavLink>
      </nav>
    </aside>
  );
}
