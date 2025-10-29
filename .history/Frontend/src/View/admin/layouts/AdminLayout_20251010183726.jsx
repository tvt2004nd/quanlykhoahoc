import React from "react";
import "./AdminLayout.css";
import Sidebar from "../components/AdminSidebar";
import FooterHeader from "../components/FooterHeader";

const AdminLayout = ({ children }) => {
  return (
    <div className="admin-layout">
      <div className="sidebar">
        <Sidebar />
      </div>

      <div className="main-content">
        <header className="admin-header">
          <FooterHeader />
        </header>

        <main className="admin-body">{children}</main>

        <footer className="admin-footer">
          © 2025 Hệ thống Quản lý Khóa học Trực tuyến | Bảng điều khiển Quản trị
        </footer>
      </div>
    </div>
  );
};

export default AdminLayout;
