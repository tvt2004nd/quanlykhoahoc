import React, { useState } from "react";
import AdminHeader from "../components/AdminHeader";
import AdminSidebar from "../components/AdminSidebar";
import AdminFooter from "../components/AdminFooter";

export default function AdminLayout() {
  const [page, setPage] = useState("Dashboard");

  const renderPage = () => {
    switch (page) {
      case "Dashboard":
        return <h2>📊 Welcome to Dashboard</h2>;
      case "Manage Teachers":
        return <h2>👩‍🏫 Manage Teachers</h2>;
      case "Manage Students":
        return <h2>🎓 Manage Students</h2>;
      case "Manage Courses":
        return <h2>📚 Manage Courses</h2>;
      case "Statistics":
        return <h2>📈 Statistics</h2>;
      default:
        return <h2>Page not found</h2>;
    }
  };

  return (
    <div className="admin-layout">
      <AdminSidebar currentPage={page} onNavigate={setPage} />
      <div className="main-content">
        <AdminHeader />
        <div className="content-area">{renderPage()}</div>
        <AdminFooter />
      </div>
    </div>
  );
}
