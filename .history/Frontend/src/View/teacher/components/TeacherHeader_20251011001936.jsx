import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./TeacherHeader.css"; // thêm CSS riêng cho header

export default function TeacherHeader() {
  const navigate = useNavigate();
  const teacherName = localStorage.getItem("teacherName") || "Giảng viên A";
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("teacherId");
    localStorage.removeItem("teacherName");

    alert("Bạn đã đăng xuất thành công!");
    navigate("/");
  };

  return (
    <header className="teacher-header">
      <div className="header-logo">
        <Link to="/teacher/dashboard" className="logo-text">
          KhoaHocViet
        </Link>
      </div>

      <nav className="header-nav-right">
        <span className="welcome-text">Xin chào, {teacherName}</span>

        {/* Menu người dùng */}
        <div className="user-menu-dropdown">
          <button
            className="avatar-button"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            👤
          </button>

          {menuOpen && (
            <div className="dropdown-content">
              <Link to="/teacher/profile" onClick={() => setMenuOpen(false)}>
                Hồ sơ cá nhân
              </Link>
              <button onClick={handleLogout} className="logout-btn">
                Đăng xuất
              </button>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
