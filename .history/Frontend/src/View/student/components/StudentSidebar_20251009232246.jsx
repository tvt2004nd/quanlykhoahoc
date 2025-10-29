import React from "react";
import { NavLink } from "react-router-dom";

// Sidebar chỉ dành cho khu vực Dashboard của học viên
export default function StudentSidebar() {
  return (
    <aside className="student-sidebar">
      <h3 className="sidebar-title">Quản lý Tài khoản</h3>
      <nav className="sidebar-nav">
        <NavLink
          to="/student/dashboard"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          🏠 Dashboard
        </NavLink>
        <NavLink
          to="/student/my-courses"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          🎓 Khóa học của tôi
        </NavLink>
        <NavLink
          to="/student/payment-history"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          💵 Lịch sử giao dịch
        </NavLink>
        <NavLink
          to="/student/profile"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          👤 Thông tin cá nhân
        </NavLink>
      </nav>
    </aside>
  );
}
