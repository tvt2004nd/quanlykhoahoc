import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import "../layouts/AdminLayout.css"; // dùng chung layout css vì chứa style sidebar

export default function AdminSidebar({ baseUrl = "/admin" }) {
  const navigate = useNavigate();

  const menu = [
    { name: "Tổng Quan", path: "dashboard", icon: "📊" },
    { name: "Quản lý Giáo viên", path: "teachers", icon: "🧑‍🏫" },
    { name: "Quản lý Học viên", path: "students", icon: "🧑‍🎓" },
    { name: "Quản lý Khóa học", path: "courses", icon: "📚" },
    { name: "Quản lý Thanh toán", path: "payments", icon: "💳" }, // THÊM MỤC NÀY
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <aside className="admin-admin-sidebar">
      {" "}
      {/* Prefixed */}
      <div>
        <h2 className="admin-sidebar-title">Admin</h2> {/* Prefixed */}
        <nav className="admin-sidebar-nav">
          {" "}
          {/* Prefixed */}
          {menu.map((item) => (
            <NavLink
              key={item.name}
              to={`${baseUrl}/${item.path}`}
              className={
                ({ isActive }) =>
                  isActive
                    ? "admin-sidebar-link active"
                    : "admin-sidebar-link" /* Prefixed */
              }
              end={item.path === "dashboard"}
            >
              <span className="admin-link-icon">{item.icon}</span>{" "}
              {/* Prefixed */}
              <span className="admin-link-text">{item.name}</span>{" "}
              {/* Prefixed */}
            </NavLink>
          ))}
        </nav>
      </div>
      {/* Footer sidebar */}
      <div className="admin-sidebar-footer">
        {" "}
        {/* Prefixed */}
        <button className="admin-logout-btn-sidebar" onClick={handleLogout}>
          {" "}
          {/* Prefixed */}
          <span className="admin-icon">🚪</span> Đăng Xuất {/* Prefixed */}
        </button>
      </div>
    </aside>
  );
}
