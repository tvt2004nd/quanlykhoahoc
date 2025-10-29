import React from "react";
import { Outlet } from "react-router-dom";
import TeacherHeader from "../components/TeacherHeader";
import TeacherFooter from "../components/TeacherFooter";
// import TeacherSidebar from "../components/TeacherSidebar"; // Removed Sidebar
import "./TeacherLayout.css"; // Ensure this CSS is imported

export default function TeacherLayout() {
  return (
    <div className="teacher-layout">
      <TeacherHeader />
      {/* Removed teacher-content-wrapper, main content now directly below header */}
      <main className="teacher-main-content">
        <Outlet />
      </main>
      <TeacherFooter />
    </div>
  );
}
