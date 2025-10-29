import React from "react";
import { Link, useNavigate } from "react-router-dom";
// Giả định có file StudentHeader.css riêng
// import './StudentHeader.css';
import "./HeaderFooter.css";
export default function StudentHeader() {
  const navigate = useNavigate();
  const avatarUrl = "/images/default-avatar.png"; // Ảnh đại diện mặc định

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("email");
    navigate("/"); // Chuyển về trang Login/HomePage
  };

  return (
    <header className="student-header">
      <div className="header-logo">
        <Link to="/student">Khóa Học Việt</Link>
      </div>

      {/* Thanh tìm kiếm */}
      <div className="header-search-bar">
        <input type="text" placeholder="Tìm kiếm khóa học..." />
        <button className="search-button">🔍</button>
      </div>

      <nav className="header-nav-links">
        <Link to="/student/explore">📚 Khám phá</Link>
        <Link to="/student/cart" className="cart-link">
          🛒 Giỏ hàng (0)
        </Link>

        {/* Menu người dùng */}
        <div className="user-menu-dropdown">
          <img
            src={avatarUrl}
            alt="Avatar"
            className="header-avatar"
            onClick={() => {
              /* Toggle menu */
            }}
          />
          <div className="dropdown-content">
            <Link to="/student/profile">👤 Trang cá nhân</Link>
            <Link to="/student/my-courses">🎓 Khóa học của tôi</Link>
            <button onClick={handleLogout}>🚪 Đăng xuất</button>
          </div>
        </div>
      </nav>
    </header>
  );
}
