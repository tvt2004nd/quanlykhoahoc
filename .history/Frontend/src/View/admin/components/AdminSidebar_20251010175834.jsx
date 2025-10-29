import React from "react";
import { NavLink } from "react-router-dom";

/**
 * Menu Sidebar cho Admin
 * @param {string} baseUrl - Đường dẫn gốc của Admin (vd: "/admin")
 */
export default function AdminSidebar({ baseUrl = "/admin" }) {
  const menu = [
    { name: "Tổng Quan", path: "dashboard", icon: "📊" },
    { name: "Quản lý Giáo viên", path: "teachers", icon: "🧑‍🏫" },
    { name: "Quản lý Học viên", path: "students", icon: "🧑‍🎓" },
    { name: "Quản lý Khóa học", path: "courses", icon: "📚" },
    { name: "Thống kê", path: "statistics", icon: "📈" },
  ];

  return (
    <aside className="admin-sidebar">
      <h2 className="sidebar-title">Menu Chính</h2>
      <nav className="sidebar-nav">
        {menu.map((item) => (
          <NavLink
            key={item.name}
            // Thiết lập đường dẫn tương đối (vd: /admin/dashboard)
            to={`${baseUrl}/${item.path}`}
            className={({ isActive }) =>
              isActive ? "sidebar-link active" : "sidebar-link"
            }
            // Đảm bảo chỉ active khi path trùng khớp hoàn toàn (quan trọng cho index route)
            end={item.path === "dashboard"}
          >
            <span className="link-icon">{item.icon}</span>
            <span className="link-text">{item.name}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
