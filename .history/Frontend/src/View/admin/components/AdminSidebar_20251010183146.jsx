import React from "react";
import { NavLink, useNavigate } from "react-router-dom"; // Thêm useNavigate
import  
/**
 * Menu Sidebar cho Admin
 */
export default function AdminSidebar({ baseUrl = "/admin" }) {
  const navigate = useNavigate(); // Hook để chuyển trang

  const menu = [
    { name: "Tổng Quan", path: "dashboard", icon: "📊" },
    { name: "Quản lý Giáo viên", path: "teachers", icon: "🧑‍🏫" },
    { name: "Quản lý Học viên", path: "students", icon: "🧑‍🎓" },
    { name: "Quản lý Khóa học", path: "courses", icon: "📚" },
    { name: "Thống kê", path: "statistics", icon: "📈" },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <aside className="admin-sidebar">
      {/* Giữ nguyên phần Menu Chính */}
      <h2 className="sidebar-title">Menu Chính</h2>
      <nav className="sidebar-nav">
        {menu.map((item) => (
          <NavLink
            key={item.name}
            to={`${baseUrl}/${item.path}`}
            className={({ isActive }) =>
              isActive ? "sidebar-link active" : "sidebar-link"
            }
            end={item.path === "dashboard"}
          >
            <span className="link-icon">{item.icon}</span>
            <span className="link-text">{item.name}</span>
          </NavLink>
        ))}
      </nav>

      {/* Thêm nút Đăng Xuất vào cuối Sidebar */}
      <div className="sidebar-footer">
        <button className="logout-btn-sidebar" onClick={handleLogout}>
          <span className="icon">🚪</span> Đăng Xuất
        </button>
      </div>
    </aside>
  );
}
