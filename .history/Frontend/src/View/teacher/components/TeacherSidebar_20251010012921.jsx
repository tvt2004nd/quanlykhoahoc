import React from "react";
import { NavLink } from "react-router-dom";

export default function TeacherSidebar() {
  return (
    <aside className="teacher-sidebar">
      <h3
        className="sidebar-title"
        style={{ padding: "0 20px", marginBottom: "20px" }}
      >
        Menu Giảng dạy
      </h3>
      <nav className="sidebar-nav">
        <NavLink
          to="/teacher/dashboard"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
          style={{
            display: "block",
            padding: "10px 20px",
            textDecoration: "none",
            color: "white",
          }}
        >
          🏠 Dashboard
        </NavLink>
        <NavLink
          to="/teacher/courses"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
          style={{
            display: "block",
            padding: "10px 20px",
            textDecoration: "none",
            color: "white",
          }}
        >
          📚 Quản lý Khóa học
        </NavLink>
        <NavLink
          to="/teacher/profile"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
          style={{
            display: "block",
            padding: "10px 20px",
            textDecoration: "none",
            color: "white",
          }}
        >
          👤 Hồ sơ Cá nhân
        </NavLink>
        {/* Thêm link đăng xuất */}
      </nav>
    </aside>
  );
}
