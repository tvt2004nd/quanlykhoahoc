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
    avatar: "https://via.placeholder.com/40/007bff/ffffff?text=HV",
  });
  const [cartItemCount, setCartItemCount] = useState(0);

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

        // Assuming cartCount is updated elsewhere or fetched properly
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
      <div className="header-content-wrapper">
        <div className="header-left">
          <Link to="/student/dashboard" className="header-logo">
            {" "}
            {/* Changed to /student for the base student route */}
            <GraduationCap size={28} className="logo-icon" />
            <span>KhoaHocViet</span>
          </Link>
        </div>
        <nav className="header-nav-links">
          <NavLink to="/student/dashboard" className="nav-item" end>
            {" "}
            {/* Changed to /student */}
            <Home size={18} /> Trang chủ
          </NavLink>
          <NavLink to="/student/my-courses" className="nav-item">
            <BookOpen size={18} /> Khóa học của tôi
          </NavLink>
          <NavLink to="/student/payment-history" className="nav-item">
            <DollarSign size={18} /> Lịch sử thanh toán
          </NavLink>
          <NavLink to="/student/cart" className="nav-item cart-link">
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
