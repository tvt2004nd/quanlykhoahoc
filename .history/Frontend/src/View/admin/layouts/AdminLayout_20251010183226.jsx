import React from "react";
import { Outlet } from "react-router-dom";
import AdminHeader from "../components/AdminHeader";
import AdminSidebar from "../components/AdminSidebar";
import AdminFooter from "../components/AdminFooter";
import "./AdminLayout.css"; // CSS bố cục chính

export default function AdminLayout() {
  return (
    <div className="admin-layout-container">
      {/* Sidebar cố định bên trái */}
      <AdminSidebar baseUrl="/admin" />

      {/* Khu vực bên phải */}
      <div className="admin-main-content">
        {/* Header */}
        <AdminHeader />

        {/* Nội dung trang con */}
        <main className="admin-page-content">
          <Outlet />
        </main>

        {/* Footer */}
        <AdminFooter />
      </div>
    </div>
  );
}
