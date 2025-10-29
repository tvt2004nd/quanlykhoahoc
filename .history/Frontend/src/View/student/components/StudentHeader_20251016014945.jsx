import React, { useEffect, useState } from "react"; // Import useEffect
import { Link, useNavigate, NavLink } from "react-router-dom";
import {
  BookOpen,
  ShoppingCart,
  User,
  LogOut,
  ChevronDown,
  GraduationCap,
  Search,
} from "lucide-react";
import { apiFetch } from "../../../utils/api.js"; // Import apiFetch
import "./StudentHeader.css";

export default function StudentHeader() {
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);
  const [student, setStudent] = useState({
    name: "Học viên",
    avatar: "https://via.placeholder.com/40/007bff/ffffff?text=HV",
  }); // State để lưu thông tin học viên

  const token = localStorage.getItem("token"); // Lấy token

  useEffect(() => {
    if (!token) {
      // Nếu không có token, chuyển hướng về trang đăng nhập
      navigate("/login");
      return;
    }

    const fetchStudentInfo = async () => {
      try {
        const data = await apiFetch("/student/me", {
          headers: { Authorization: `Bearer ${token}` },
        });

        setStudent({
          name: data.name || "Học viên",
          // Construct full avatar URL if available, otherwise use default
          avatar:
            data.avatar?.trim() ||
            "https://via.placeholder.com/40/007bff/ffffff?text=HV",
        });
      } catch (err) {
        console.error("Lỗi lấy thông tin học viên:", err);
        // Nếu có lỗi, có thể do token không hợp lệ/hết hạn
        // Xóa token và chuyển hướng về trang đăng nhập
        localStorage.removeItem("token");
        // localStorage.removeItem("email"); // Không cần thiết nếu chỉ lưu token
        // localStorage.removeItem("studentName"); // Sẽ không còn dùng
        // localStorage.removeItem("studentAvatar"); // Sẽ không còn dùng
        navigate("/login");
      }
    };

    fetchStudentInfo();
  }, [token, navigate]); // Dependencies: token và navigate

  const handleLogout = () => {
    localStorage.clear(); // Xóa tất cả các mục trong localStorage (bao gồm cả token)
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
            <img
              src={student.avatar} // Sử dụng avatar từ state
              alt="Avatar"
              className="header-avatar"
            />
            <span className="student-name">{student.name}</span>{" "}
            {/* Sử dụng tên từ state */}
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
