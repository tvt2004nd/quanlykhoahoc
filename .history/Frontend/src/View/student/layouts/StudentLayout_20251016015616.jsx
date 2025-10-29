// src/View/student/layouts/StudentLayout.jsx
import React from "react";
import { Outlet } from "react-router-dom";
import StudentHeader from "../components/StudentHeader";
import StudentFooter from "../components/StudentFooter";
// import StudentSidebar from "../components/StudentSidebar"; // Đã xóa Sidebar
import "./StudentLayout.css"; // Vẫn giữ CSS cho layout

export default function StudentLayout() {
  return (
    <div className="student-layout-wrapper">
      <StudentHeader />
      {/* Khu vực nội dung chính, không còn sidebar */}
      <main className="student-main-content no-sidebar">
        <Outlet />
      </main>
      <StudentFooter />
    </div>
  );
}
