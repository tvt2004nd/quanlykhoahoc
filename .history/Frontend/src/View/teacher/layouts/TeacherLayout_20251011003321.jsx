import React from "react";
import { Outlet } from "react-router-dom";
import TeacherHeader from "../components/TeacherHeader";
import TeacherFooter from "../components/TeacherFooter";
import "./TeacherLayout.css";

export default function TeacherLayout() {
  return (
    <div className="teacher-layout">
      <TeacherHeader />
      <main className="teacher-content">
        {" "}
        {/* main content giờ chiếm toàn bộ chiều rộng */}
        <Outlet />
      </main>
      <TeacherFooter />
    </div>
  );
}
