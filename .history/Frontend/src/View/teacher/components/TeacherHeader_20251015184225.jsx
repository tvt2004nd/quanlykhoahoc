import React, { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  User,
  LogOut,
  ChevronDown,
  GraduationCap,
  Percent, // Import the Percent icon for promotions
} from "lucide-react";
import { apiFetch } from "../../../utils/api.js";
import "./TeacherHeader.css";

export default function TeacherHeader() {
  const navigate = useNavigate();
  const [teacher, setTeacher] = useState({
    name: "Giáo viên",
    avatar: "https://via.placeholder.com/40/007bff/ffffff?text=AV",
    introduce: "",
  });
  const [showDropdown, setShowDropdown] = useState(false);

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
          name: data.name || "Giáo viên",
          avatar:
            data.avatar?.trim() ||
            "https://via.placeholder.com/40/007bff/ffffff?text=AV",
          introduce: data.introduce || "",
        });
      } catch (err) {
        console.error("Lỗi lấy thông tin teacher:", err);
        localStorage.removeItem("token");
        navigate("/login");
      }
    };

    fetchTeacherInfo();
  }, [token, navigate]);

  const handleLogout = () => {
    localStorage.clear();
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
          <NavLink to="/teacher/students" className="nav-item">
            <User size={18} /> Học viên
          </NavLink>
          <NavLink to="/teacher/promotions" className="nav-item">
            {" "}
            {/* Thêm NavLink cho Khuyến Mãi */}
            <Percent size={18} /> Khuyến Mãi
          </NavLink>
        </nav>
      </div>

      <div className="teacher-navbar-right">
        <div className={`profile-dropdown ${showDropdown ? "open" : ""}`}>
          <button className="profile-toggle" onClick={toggleDropdown}>
            <img
              src={
                teacher.avatar ||
                "https://via.placeholder.com/40/007bff/ffffff?text=AV"
              }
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
                onClick={() => setShowDropdown(false)}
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
