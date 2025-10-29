import React from "react";
import { Outlet } from "react-router-dom";
import TeacherHeader from "../components/TeacherHeader";
import TeacherSidebar from "../components/TeacherSidebar";
// import TeacherFooter from '../components/TeacherFooter'; // Tùy chọn, thường không dùng footer trong dashboard
import "./TeacherLayout.css";

export default function TeacherLayout() {
  // Logic kiểm tra vai trò người dùng (Phải là Teacher)

  return (
    <div className="teacher-layout-wrapper">
      <TeacherHeader />
      <div className="teacher-main-area">
        <TeacherSidebar />
        <main className="teacher-content">
          <Outlet />
        </main>
      </div>
      {/* <TeacherFooter /> */}
    </div>
  );
}
