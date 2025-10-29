import React, { useState } from "react";
import { Link, useNavigate, NavLink } from "react-router-dom";
import {
  BookOpen,
  ShoppingCart,
  User,
  LogOut,
  ChevronDown,
  GraduationCap,
  Search,
} from "lucide-react"; // Import thêm icon
import "./StudentHeader.css"; // Dùng CSS riêng cho Student Header

export default function StudentHeader() {
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false); // State để quản lý hiển thị dropdown
  const studentName = localStorage.getItem("studentName") || "Học viên"; // Lấy tên học viên
  const avatarUrl =
    localStorage.getItem("studentAvatar") ||
    "https://via.placeholder.com/40/007bff/ffffff?text=HV"; // Ảnh đại diện mặc định

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("email");
    localStorage.removeItem("studentName"); // Xóa tên học viên
    localStorage.removeItem("studentAvatar"); // Xóa avatar
    alert("Bạn đã đăng xuất!");
    navigate("/");
  };

  const toggleDropdown = () => {
    setShowDropdown(!showDropdown);
  };

  return (
    <header className="student-header">
      <div className="header-left">
        <Link to="/student" className="header-logo">
          <GraduationCap size={28} className="logo-icon" />
          <span>KhoaHocViet</span>
        </Link>

        {/* Thanh tìm kiếm */}
        <div className="header-search-bar">
          <input type="text" placeholder="Tìm kiếm khóa học..." />
          <button className="search-button">
            <Search size={20} />
          </button>
        </div>
      </div>

      <nav className="header-nav-links">
        <NavLink to="/student/explore" className="nav-item">
          <BookOpen size={18} /> Khám phá
        </NavLink>
        <NavLink to="/student/cart" className="nav-item cart-link">
          <ShoppingCart size={18} /> Giỏ hàng (0)
        </NavLink>

        {/* Menu người dùng */}
        <div className={`user-menu-dropdown ${showDropdown ? "open" : ""}`}>
          <button className="user-menu-toggle" onClick={toggleDropdown}>
            <img src={avatarUrl} alt="Avatar" className="header-avatar" />
            <span className="student-name">{studentName}</span>
            <ChevronDown
              size={18}
              className={`dropdown-icon ${showDropdown ? "rotate" : ""}`}
            />
          </button>
          {showDropdown && (
            <div className="dropdown-content">
              <NavLink
                to="/student/profile"
                className="dropdown-item"
                onClick={() => setShowDropdown(false)}
              >
                <User size={18} /> Trang cá nhân
              </NavLink>
              <NavLink
                to="/student/my-courses"
                className="dropdown-item"
                onClick={() => setShowDropdown(false)}
              >
                <BookOpen size={18} /> Khóa học của tôi
              </NavLink>
              <button
                className="dropdown-item logout-button"
                onClick={handleLogout}
              >
                <LogOut size={18} /> Đăng xuất
              </button>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
