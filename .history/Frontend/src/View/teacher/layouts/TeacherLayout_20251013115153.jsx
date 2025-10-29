import React from "react";
import { Outlet } from "react-router-dom";
import TeacherHeader from "../components/TeacherHeader";
import TeacherFooter from "../components/TeacherFooter";
import TeacherSidebar from "../components/TeacherSidebar"; // Import Sidebar
import "./TeacherLayout.css"; // Ensure this CSS is imported

export default function TeacherLayout() {
  return (
    <div className="teacher-layout">
      <TeacherHeader />
      <div className="teacher-content-wrapper">
        {" "}
        {/* New wrapper for sidebar + main */}
        <TeacherSidebar /> {/* Place Sidebar here */}
        <main className="teacher-main-content">
          <Outlet />
        </main>
      </div>
      <TeacherFooter />
    </div>
  );
}
