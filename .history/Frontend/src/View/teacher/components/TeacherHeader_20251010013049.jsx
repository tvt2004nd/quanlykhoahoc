import React from "react";
import { Link, useNavigate } from "react-router-dom";
// Giả định có file TeacherLayout.css chứa style cho Header
// import './Header.css';

export default function TeacherHeader() {
  const navigate = useNavigate();
  const teacherName = "Giảng viên A"; // Lấy từ state/context

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("teacherId");
    navigate("/"); // Chuyển về trang Login
  };

  return (
    <header className="teacher-header">
      <div className="header-logo">
        <Link to="/teacher/dashboard">Quản lý Giảng dạy</Link>
      </div>

      <nav className="header-nav-right">
        <span className="welcome-text">Xin chào, {teacherName}</span>

        {/* Menu người dùng */}
        <div className="user-menu-dropdown">
          <button
            className="avatar-button"
            onClick={() => {
              /* Toggle menu */
            }}
          >
            👤
          </button>
          <div className="dropdown-content">
            <Link to="/teacher/profile">Hồ sơ cá nhân</Link>
            <button onClick={handleLogout} className="logout-btn">
              Đăng xuất
            </button>
          </div>
        </div>
      </nav>
    </header>
  );
}
