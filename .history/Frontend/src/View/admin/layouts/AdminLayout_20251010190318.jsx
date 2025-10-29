import React from "react";
import { Outlet } from "react-router-dom";
import AdminHeader from "../components/AdminHeader";
import AdminSidebar from "../components/AdminSidebar";
import AdminFooter from "../components/AdminFooter";
import "./AdminLayout.css";

export default function AdminLayout() {
  return (
    <div className="admin-layout-root">
      <AdminSidebar />
      <div className="admin-main-content">
        <div className="header-container">
          <AdminHeader />
        </div>

        <div className="admin-page-content">
          <Outlet />
        </div>

        <div className="footer-container">
          <AdminFooter />
        </div>
      </div>
    </div>
  );
}
