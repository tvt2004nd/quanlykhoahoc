// src/components/student/layout/StudentHeader.js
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

  // Function to fetch and update cart count
  const fetchCartCount = async () => {
    if (!token) {
      setCartItemCount(0);
      localStorage.removeItem("student-cartCount"); // Clear cartCount if no token
      return;
    }
    try {
      const allEnrollments = await apiFetch("/student/enrollment", {
        headers: { Authorization: `Bearer ${token}` },
      });
      // Filter enrollments with "PENDING" status
      const pendingCount = allEnrollments.filter(
        (e) => e.status === "PENDING"
      ).length;
      setCartItemCount(pendingCount);
      localStorage.setItem("student-cartCount", pendingCount); // Update localStorage
    } catch (err) {
      console.error("Lỗi lấy số lượng giỏ hàng:", err);
      setCartItemCount(0); // Set to 0 on error
      localStorage.removeItem("student-cartCount");
    }
  };

  useEffect(() => {
    // Always check token here
    if (!token) {
      navigate("/login"); // Redirect to login if no token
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

        // Fetch cart count on initial load
        fetchCartCount();
      } catch (err) {
        console.error("Lỗi lấy thông tin học viên:", err);
        localStorage.removeItem("token"); // Clear invalid token
        navigate("/login"); // Redirect to login on error
      }
    };

    fetchStudentInfoAndCart();

    // Listen for custom event to update cart count
    window.addEventListener("student-cartUpdated", fetchCartCount);

    // Cleanup event listener when component unmounts
    return () => {
      window.removeEventListener("student-cartUpdated", fetchCartCount);
    };
  }, [token, navigate]); // Dependencies for useEffect

  const handleLogout = () => {
    localStorage.clear(); // Clear all local storage data
    alert("Bạn đã đăng xuất!");
    navigate("/"); // Redirect to home page after logout
  };

  const toggleDropdown = () => {
    setShowDropdown(!showDropdown);
  };

  return (
    <header className="student-header">
      <div className="student-header-content-wrapper">
        <div className="student-header-left">
          <Link to="/student/dashboard" className="student-header-logo">
            <GraduationCap size={28} className="student-logo-icon" />
            <span>KhoaHocViet</span>
          </Link>
        </div>
        <nav className="student-header-nav-links">
          <NavLink to="/student/dashboard" className="student-nav-item" end>
            <Home size={18} /> Trang chủ
          </NavLink>
          <NavLink to="/student/my-courses" className="student-nav-item">
            <BookOpen size={18} /> Khóa học của tôi
          </NavLink>
          <NavLink to="/student/payment-history" className="student-nav-item">
            <DollarSign size={18} /> Lịch sử thanh toán
          </NavLink>
          <NavLink
            to="/student/cart"
            className="student-nav-item student-cart-link"
          >
            <ShoppingCart size={18} /> Giỏ hàng ({cartItemCount})
          </NavLink>
          <div
            className={`student-user-menu-dropdown ${
              showDropdown ? "open" : ""
            }`}
          >
            <button
              className="student-user-menu-toggle"
              onClick={toggleDropdown}
            >
              <img
                src={student.avatar}
                alt="Avatar"
                className="student-header-avatar"
              />
              <span className="student-name">{student.name}</span>
              <ChevronDown
                size={18}
                className={`student-dropdown-icon ${
                  showDropdown ? "rotate" : ""
                }`}
              />
            </button>
            {showDropdown && (
              <div className="student-dropdown-content">
                <NavLink
                  to="/student/profile"
                  className="student-dropdown-item"
                  onClick={() => setShowDropdown(false)}
                >
                  <User size={18} /> Trang cá nhân
                </NavLink>
                <button
                  className="student-dropdown-item student-logout-button"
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
