import React from "react";
import { Link, useNavigate } from "react-router-dom";
import "./TeacherLayout.css";

export default function TeacherHeader() {
  const navigate = useNavigate();
  const teacherName = localStorage.getItem("teacherName") || "Giảng viên A";

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <header className="teacher-header">
      <div className="topbar">
        <div className="topbar-left">
          <span>📞 Hotline: 1800.6947 | Email: support@khoahocviet.com</span>
        </div>
        <div className="topbar-right">
          <span className="link">Góp ý</span>
          <span className="divider">|</span>
          <span onClick={() => navigate("/")} className="link">
            Đăng xuất
          </span>
        </div>
      </div>

      <div className="navbar">
        <div className="nav-left">
          <Link to="/teacher/dashboard" className="logo">
            <span className="logo-highlight">KhoaHoc</span>Viet.com
          </Link>
        </div>

        <div className="nav-center">
          <input
            type="text"
            className="search-bar"
            placeholder="🔍 Tìm khóa học, giảng viên hoặc bài giảng..."
          />
        </div>

        <div className="nav-right">
          <span className="welcome">Xin chào, {teacherName}</span>
          <button className="cart-btn">🛒</button>
        </div>
      </div>
    </header>
  );
}
