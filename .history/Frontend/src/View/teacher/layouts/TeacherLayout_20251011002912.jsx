import React from "react";
import { Outlet } from "react-router-dom";
import TeacherHeader from "../components/TeacherHeader";
import TeacherFooter from "../components/TeacherFooter";
import TeacherSidebar from "../components/TeacherSidebar"; // Import Sidebar
import "./TeacherLayout.css"; // Đảm bảo đã import CSS

export default function TeacherLayout() {
  return (
    <div className="teacher-layout">
      <TeacherHeader />
      <div className="teacher-main-content-wrapper">
        {" "}
        {/* Thêm wrapper cho sidebar và nội dung chính */}
        <TeacherSidebar />
        <main className="teacher-content">
          <Outlet />
        </main>
      </div>
      <TeacherFooter />
    </div>
  );
}
