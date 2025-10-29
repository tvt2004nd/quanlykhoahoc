// TeacherLayout.jsx

import React from "react";
import { Outlet } from "react-router-dom";
import TeacherHeader from "../components/TeacherHeader";
import TeacherFooter from "../components/TeacherFooter";
import "./TeacherLayout.css"; // Ensure this CSS is imported

export default function TeacherLayout() {
  return (
    <div className="teacher-layout">
      <TeacherHeader />
      <main className="teacher-main-content">
        {/* Outlet sẽ render trang con (Lessons, Dashboard, v.v.) */}
        <Outlet />
      </main>
      <TeacherFooter />
    </div>
  );
}
