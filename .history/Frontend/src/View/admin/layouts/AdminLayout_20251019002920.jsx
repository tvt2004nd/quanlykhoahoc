import React from "react";
import { Outlet } from "react-router-dom";
import AdminHeader from "../components/AdminHeader";
import AdminSidebar from "../components/AdminSidebar";
import AdminFooter from "../components/AdminFooter";
import "./AdminLayout.css";

export default function AdminLayout() {
  return (
    <div className="admin-admin-layout-root">
      {" "}
      {/* Prefixed */}
      <AdminSidebar />
      <div className="admin-admin-main-content">
        {" "}
        {/* Prefixed */}
        <div className="admin-header-container">
          {" "}
          {/* Prefixed */}
          <AdminHeader />
        </div>
        <div className="admin-admin-page-content">
          {" "}
          {/* Prefixed */}
          <Outlet />
        </div>
        <div className="admin-footer-container">
          {" "}
          {/* Prefixed */}
          <AdminFooter />
        </div>
      </div>
    </div>
  );
}
