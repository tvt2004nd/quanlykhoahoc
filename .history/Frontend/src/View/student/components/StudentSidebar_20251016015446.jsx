// src/View/student/components/StudentSidebar.jsx
import React from "react";
import { NavLink } from "react-router-dom";
import { Home, BookOpen, DollarSign, User } from "lucide-react"; // Import icons

export default function StudentSidebar() {
  return (
    <aside className="student-sidebar">
      <h3 className="sidebar-title">Quản lý Tài khoản</h3>
      <nav className="sidebar-nav">
        <NavLink
          to="/student" // Dashboard chính của học viên
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
          end // Đảm bảo chỉ active khi đúng /student
        >
          <Home size={18} /> Dashboard
        </NavLink>
        <NavLink
          to="/student/my-courses"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          <BookOpen size={18} /> Khóa học của tôi
        </NavLink>
        <NavLink
          to="/student/payment-history"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          <DollarSign size={18} /> Lịch sử giao dịch
        </NavLink>
        <NavLink
          to="/student/profile"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          <User size={18} /> Thông tin cá nhân
        </NavLink>
      </nav>
    </aside>
  );
}
