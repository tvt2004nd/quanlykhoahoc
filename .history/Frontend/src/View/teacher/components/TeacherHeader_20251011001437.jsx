import React from "react";
import { Link, useNavigate } from "react-router-dom";
import "./TeacherLayout.css";

export default function TeacherHeader() {
  const navigate = useNavigate();
  const teacherName = localStorage.getItem("teacherName") || "Giảng viên A";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("teacherId");
    navigate("/");
  };

  return (
    <header className="teacher-header">
      <div className="header-left">
        <Link to="/teacher/dashboard" className="header-logo">
          🎓 Quản lý Giảng dạy
        </Link>
      </div>
      <nav className="header-right">
        <span className="welcome-text">Xin chào, {teacherName}</span>
        <div className="user-menu">
          <button className="avatar-btn">👤</button>
          <div className="dropdown-menu">
            <Link to="/teacher/profile">Hồ sơ cá nhân</Link>
            <button onClick={handleLogout}>Đăng xuất</button>
          </div>
        </div>
      </nav>
    </header>
  );
}
