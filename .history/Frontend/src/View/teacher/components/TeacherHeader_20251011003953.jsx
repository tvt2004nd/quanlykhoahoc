import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  User,
  LogOut,
  ChevronDown,
} from "lucide-react"; // Bỏ BarChart2

import "./TeacherHeader.css";

export default function TeacherHeader() {
  const navigate = useNavigate();
  const teacherAvatar =
    localStorage.getItem("teacherAvatar") ||
    "https://via.placeholder.com/40/007bff/ffffff?text=AV";
  const teacherName = localStorage.getItem("teacherName") || "Giảng viên A";
  const [showDropdown, setShowDropdown] = useState(false);

  const handleLogout = () => {
    localStorage.clear();
    alert("Bạn đã đăng xuất!");
    navigate("/");
  };

  const toggleDropdown = () => {
    setShowDropdown(!showDropdown);
  };

  return (
    <header className="teacher-navbar">
      <div className="teacher-navbar-left">
        <span
          className="teacher-logo"
          onClick={() => navigate("/teacher/dashboard")}
        >
          KhoaHocViet
        </span>
        <nav className="teacher-nav-links">
          <NavLink to="/teacher/dashboard" className="nav-item">
            <LayoutDashboard size={18} />
            Dashboard
          </NavLink>
          <NavLink to="/teacher/courses" className="nav-item">
            <BookOpen size={18} />
            Khóa học của tôi
          </NavLink>
          <NavLink to="/teacher/students" className="nav-item">
            <User size={18} />
            Học viên
          </NavLink>
          {/* Đã bỏ "Thống kê" ở đây */}
        </nav>
      </div>

      <div className="teacher-navbar-right">
        <div className={`profile-dropdown ${showDropdown ? "open" : ""}`}>
          {" "}
          {/* Thêm class 'open' */}
          <button className="profile-toggle" onClick={toggleDropdown}>
            <img src={teacherAvatar} alt="Avatar" className="teacher-avatar" />
            <span className="teacher-name">{teacherName}</span>
            <ChevronDown
              size={18}
              className={`dropdown-icon ${showDropdown ? "rotate" : ""}`}
            />
          </button>
          {/* Dropdown menu */}
          {showDropdown && (
            <div className="dropdown-menu">
              <NavLink
                to="/teacher/profile"
                className="dropdown-item"
                onClick={() => setShowDropdown(false)}
              >
                <User size={18} /> Hồ sơ cá nhân
              </NavLink>
              <button
                className="dropdown-item logout-button-dropdown"
                onClick={handleLogout}
              >
                <LogOut size={18} /> Đăng xuất
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
