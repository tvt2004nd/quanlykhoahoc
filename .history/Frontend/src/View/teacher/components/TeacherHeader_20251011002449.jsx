import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, BookOpen, User, LogOut } from "lucide-react";
import "./TeacherHeader.css";

export default function TeacherHeader() {
  const navigate = useNavigate();
  const teacherName = localStorage.getItem("teacherName") || "Giảng viên A";

  const handleLogout = () => {
    localStorage.clear();
    alert("Bạn đã đăng xuất!");
    navigate("/");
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
            Khóa học
          </NavLink>
          <NavLink to="/teacher/profile" className="nav-item">
            <User size={18} />
            Hồ sơ
          </NavLink>
        </nav>
      </div>

      <div className="teacher-navbar-right">
        <span className="teacher-name">👋 {teacherName}</span>
        <button className="logout-button" onClick={handleLogout}>
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}
