// src/View/student/layouts/StudentLayout.jsx
import React from "react";
import { Outlet } from "react-router-dom";
import StudentHeader from "../components/StudentHeader";
import StudentFooter from "../components/StudentFooter";
import StudentSidebar from "../components/StudentSidebar"; // Đã thêm lại Sidebar
import "./StudentLayout.css";

export default function StudentLayout() {
  return (
    <div className="student-layout-wrapper">
      <StudentHeader />
      <div className="student-content-area">
        {" "}
        {/* Khu vực chứa Sidebar và Main content */}
        <StudentSidebar />
        <main className="student-main-content">
          <Outlet />
        </main>
      </div>
      <StudentFooter />
    </div>
  );
}
