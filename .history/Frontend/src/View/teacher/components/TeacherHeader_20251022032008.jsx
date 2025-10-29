import React, { useEffect, useState, useRef } from "react"; // Thêm useRef
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  User, // Sử dụng User cho Học viên
  LogOut,
  ChevronDown,
  GraduationCap,
  Percent, // Icon cho Khuyến Mãi
  PlusSquare, // Icon cho Tạo khóa học (Course Form)
} from "lucide-react"; // Import PlusSquare

import { apiFetch } from "../../../utils/api.js";
import "./TeacherHeader.css";

export default function TeacherHeader() {
  const navigate = useNavigate();
  const [teacher, setTeacher] = useState({
    name: "Giáo viên",
    avatar: "https://via.placeholder.com/40/007bff/ffffff?text=AV", // Placeholder mặc định
    introduce: "",
  });
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null); // Tạo ref cho dropdown

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    const fetchTeacherInfo = async () => {
      try {
        const data = await apiFetch("/teacher/me", {
          headers: { Authorization: `Bearer ${token}` },
        });

        setTeacher({
          name: data.fullName || data.username || "Giáo viên", // Sử dụng fullName hoặc username
          avatar:
            data.avatarUrl?.trim() || // Giả định avatarUrl là trường ảnh
            "https://via.placeholder.com/40/007bff/ffffff?text=AV",
          introduce: data.introduce || "",
        });
      } catch (err) {
        console.error("Lỗi lấy thông tin teacher:", err);
        // Xóa token và chuyển hướng nếu API lỗi hoặc token không hợp lệ
        localStorage.removeItem("token");
        navigate("/login");
      }
    };

    fetchTeacherInfo();
  }, [token, navigate]);

  // Logic đóng dropdown khi click bên ngoài
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    localStorage.clear(); // Xóa tất cả các item trong localStorage
    navigate("/login");
  };

  const toggleDropdown = () => setShowDropdown((prev) => !prev);

  return (
    <header className="teacher-navbar">
      <div className="teacher-navbar-left">
        <span
          className="teacher-logo"
          onClick={() => navigate("/teacher/dashboard")}
        >
          <GraduationCap size={28} /> KhoaHocViet
        </span>
        <nav className="teacher-nav-links">
          <NavLink to="/teacher/dashboard" className="nav-item">
            <LayoutDashboard size={18} /> Dashboard
          </NavLink>
          <NavLink to="/teacher/courses" className="nav-item">
            <BookOpen size={18} /> Khóa học của tôi
          </NavLink>
          {/* NavLink MỚI cho Học viên, đường dẫn phải khớp với AppRoutes.js */}
          <NavLink to="/teacher/students" className="nav-item">
            <User size={18} /> Học viên
          </NavLink>
          {/* NavLink MỚI cho Tạo khóa học, đường dẫn phải khớp với AppRoutes.js */}
          <NavLink to="/teacher/course-form" className="nav-item">
            <PlusSquare size={18} /> Tạo khóa học
          </NavLink>
          {/* NavLink cho Khuyến Mãi, đường dẫn phải khớp với AppRoutes.js */}
          <NavLink to="/teacher/promotions" className="nav-item">
            <Percent size={18} /> Khuyến Mãi
          </NavLink>
        </nav>
      </div>

      <div className="teacher-navbar-right" ref={dropdownRef}>
        {" "}
        {/* Gán ref vào đây */}
        <div className={`profile-dropdown ${showDropdown ? "open" : ""}`}>
          <button className="profile-toggle" onClick={toggleDropdown}>
            <img
              src={teacher.avatar} // Sử dụng teacher.avatar đã được xử lý
              alt="Avatar"
              className="teacher-avatar"
            />
            <span className="teacher-name">{teacher.name}</span>
            <ChevronDown size={18} className={showDropdown ? "rotate" : ""} />
          </button>
          {showDropdown && (
            <div className="dropdown-menu">
              <NavLink
                to="/teacher/profile"
                className="dropdown-item"
                onClick={() => setShowDropdown(false)} // Đóng dropdown khi click vào item
              >
                <User size={18} /> Hồ sơ cá nhân
              </NavLink>
              <button
                className="dropdown-item logout-button-dropdown"
                onClick={handleLogout}
              >
                <LogOut size={18} /> Đăng xuất
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
