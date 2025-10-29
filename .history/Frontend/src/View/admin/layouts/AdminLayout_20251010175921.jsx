// File: View/admin/layouts/AdminLayout.jsx

import React from "react";
import { Outlet } from "react-router-dom";
import AdminHeader from "../components/AdminHeader";
import AdminSidebar from "../components/AdminSidebar";
import AdminFooter from "../components/AdminFooter";
// Import file CSS tổng hợp (hoặc đảm bảo nó được import ở App.jsx)
// import "./admin-styles.css"; // Giả sử bạn đặt CSS chung ở đây hoặc nơi khác

function AdminLayout() {
  // Bố cục sử dụng class CSS đã được thiết kế
  return (
    <div className="admin-layout-container">
      {/* Sidebar được fixed ở bên trái */}
      <AdminSidebar baseUrl="/admin" />

      {/* Vùng chính, chiếm toàn bộ không gian còn lại */}
      <div className="admin-main-content">
        {/* Header - Sticky ở trên cùng */}
        <AdminHeader />

        {/* Vùng chứa nội dung trang con (Dashboard, Quản lý...) */}
        <main className="admin-page-content">
          <Outlet />
        </main>

        {/* Footer - Đẩy xuống cuối cùng */}
        <AdminFooter />
      </div>
    </div>
  );
}

export default AdminLayout;
