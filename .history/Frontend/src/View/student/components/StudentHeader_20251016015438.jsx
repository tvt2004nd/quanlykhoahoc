// src/View/student/components/StudentHeader.jsx
import React, { useEffect, useState } from "react";
import { Link, useNavigate, NavLink } from "react-router-dom";
import {
  BookOpen,
  ShoppingCart,
  User,
  LogOut,
  ChevronDown,
  GraduationCap,
  Search,
  Home, // Import icon Home
  DollarSign, // Import icon cho lịch sử thanh toán
} from "lucide-react";
import { apiFetch } from "../../../utils/api.js";
import "./StudentHeader.css";

export default function StudentHeader() {
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);
  const [student, setStudent] = useState({
    name: "Học viên",
    avatar: "https://via.placeholder.com/40/007bff/ffffff?text=HV",
  });
  const [cartItemCount, setCartItemCount] = useState(0); // State cho số lượng sản phẩm trong giỏ hàng

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    const fetchStudentInfoAndCart = async () => {
      try {
        const studentData = await apiFetch("/student/me", {
          headers: { Authorization: `Bearer ${token}` },
        });

        setStudent({
          name: studentData.name || "Học viên",
          avatar:
            studentData.avatar?.trim() ||
            "https://via.placeholder.com/40/007bff/ffffff?text=HV",
        });

        // Lấy số lượng item trong giỏ hàng (ví dụ, bạn cần một API endpoint cho giỏ hàng)
        // const cartData = await apiFetch("/student/cart/count", { headers: { Authorization: `Bearer ${token}` } });
        // setCartItemCount(cartData.count);
        // Tạm thời set cứng hoặc lấy từ localStorage nếu có
        setCartItemCount(localStorage.getItem("cartCount") || 0);
      } catch (err) {
        console.error("Lỗi lấy thông tin học viên hoặc giỏ hàng:", err);
        localStorage.removeItem("token");
        navigate("/login");
      }
    };

    fetchStudentInfoAndCart();
  }, [token, navigate]);

  const handleLogout = () => {
    localStorage.clear();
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

        <div className="header-search-bar">
          <input type="text" placeholder="Tìm kiếm khóa học..." />
          <button className="search-button">
            <Search size={20} />
          </button>
        </div>
      </div>

      <nav className="header-nav-links">
        <NavLink to="/student" className="nav-item" end>
          {" "}
          {/* Trang chủ */}
          <Home size={18} /> Trang chủ
        </NavLink>
        <NavLink to="/student/explore" className="nav-item">
          <BookOpen size={18} /> Khám phá
        </NavLink>
        <NavLink to="/student/my-courses" className="nav-item">
          {" "}
          {/* Khóa học của tôi */}
          <BookOpen size={18} /> Khóa học của tôi
        </NavLink>
        <NavLink to="/student/payment-history" className="nav-item">
          {" "}
          {/* Lịch sử thanh toán */}
          <DollarSign size={18} /> Lịch sử TT
        </NavLink>
        <NavLink to="/student/cart" className="nav-item cart-link">
          <ShoppingCart size={18} /> Giỏ hàng ({cartItemCount})
        </NavLink>

        <div className={`user-menu-dropdown ${showDropdown ? "open" : ""}`}>
          <button className="user-menu-toggle" onClick={toggleDropdown}>
            <img src={student.avatar} alt="Avatar" className="header-avatar" />
            <span className="student-name">{student.name}</span>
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
