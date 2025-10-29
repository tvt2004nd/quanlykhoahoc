import React, { useEffect, useState } from "react";
import { Link, useNavigate, NavLink } from "react-router-dom";
import {
  BookOpen,
  ShoppingCart,
  User,
  LogOut,
  ChevronDown,
  GraduationCap,
  Home,
  DollarSign,
} from "lucide-react";
import { apiFetch } from "../../../utils/api.js";
import "./StudentHeader.css";

export default function StudentHeader() {
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);
  const [student, setStudent] = useState({
    name: "Học viên",
    avatar: "https://via.placeholder.com/40",
  });
  const [cartItemCount, setCartItemCount] = useState(0);
  const token = localStorage.getItem("token");

  const fetchCartCount = async () => {
    if (!token) return;
    try {
      const enrollments = await apiFetch("/student/enrollment");
      const pendingCount = enrollments.filter(
        (e) => e.status === "PENDING"
      ).length;
      setCartItemCount(pendingCount);
    } catch (error) {
      console.error("Lỗi khi lấy số lượng giỏ hàng:", error);
      setCartItemCount(0);
    }
  };

  useEffect(() => {
    const fetchInitialData = async () => {
      if (!token) {
        navigate("/login");
        return;
      }
      try {
        const studentData = await apiFetch("/student/me");
        setStudent({
          name: studentData.name || "Học viên",
          avatar:
            studentData.avatar?.trim() || "https://via.placeholder.com/40",
        });
        await fetchCartCount();
      } catch (err) {
        console.error("Lỗi xác thực hoặc lấy thông tin:", err);
        localStorage.clear();
        navigate("/login");
      }
    };

    fetchInitialData();
    window.addEventListener("cartUpdated", fetchCartCount);
    return () => window.removeEventListener("cartUpdated", fetchCartCount);
  }, [token, navigate]);

  const handleLogout = () => {
    localStorage.clear();
    alert("Bạn đã đăng xuất!");
    navigate("/");
  };

  const toggleDropdown = () => setShowDropdown(!showDropdown);

  return (
    <header className="student-header">
      <div className="header-content-wrapper">
        <Link to="/student/dashboard" className="header-logo">
          <GraduationCap size={28} className="logo-icon" />
          <span>KhoaHocViet</span>
        </Link>
        <nav className="header-nav-links">
          <NavLink to="/student/dashboard" className="nav-item" end>
            <Home size={18} /> Trang chủ
          </NavLink>
          <NavLink to="/student/my-courses" className="nav-item">
            <BookOpen size={18} /> Khóa học của tôi
          </NavLink>
          <NavLink to="/student/payment-history" className="nav-item">
            <DollarSign size={18} /> Lịch sử thanh toán
          </NavLink>
          <NavLink
            to="/student/cart"
            className="nav-item cart-link"
            id="cart-icon"
          >
            <ShoppingCart size={18} /> Giỏ hàng ({cartItemCount})
          </NavLink>
          <div className={`user-menu-dropdown ${showDropdown ? "open" : ""}`}>
            <button className="user-menu-toggle" onClick={toggleDropdown}>
              <img
                src={student.avatar}
                alt="Avatar"
                className="header-avatar"
              />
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
      </div>
    </header>
  );
}
