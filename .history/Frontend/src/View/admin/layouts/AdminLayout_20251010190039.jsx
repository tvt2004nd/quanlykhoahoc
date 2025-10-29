import React from "react";
import { Outlet } from "react-router-dom";
import AdminHeader from "../components/AdminHeader";
import AdminSidebar from "../components/AdminSidebar";
import AdminFooter from "../components/AdminFooter";
import "./AdminLayout.css";

export default function AdminLayout() {
  return (
    <div className="admin-layout-root">
      {/* Sidebar cố định */}
      <AdminSidebar />

      {/* Phần chính bên phải (gradient tím) */}
      <div className="admin-main-content">
        {/* Header - được căn giữa thành 1 box trắng */}
        <div className="header-container">
          <AdminHeader />
        </div>

        {/* Nội dung chính - wrapper trắng to rộng */}
        <div className="admin-page-content">
          <div className="dashboard-wrapper">
            {/* Outlet sẽ render các trang con (dashboard, teachers, ...) */}
            <Outlet />
          </div>
        </div>

        {/* Footer - được căn giữa giống header */}
        <div className="footer-container">
          <AdminFooter />
        </div>
      </div>
    </div>
  );
}
