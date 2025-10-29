import React from "react";
import { Outlet } from "react-router-dom";
import StudentHeader from "../components/StudentHeader";
import StudentFooter from "../components/StudentFooter";
import "./StudentLayout.css";

export default function StudentLayout() {
  return (
    <div className="student-layout-wrapper">
      {/* 1. Header luôn cố định */}
      <StudentHeader />

      {/* 2. Khu vực nội dung chính */}
      <main className="student-main-content">
        {/* Outlet render các trang con: HomePage, CourseDetail, MyCourses, ... */}
        <Outlet />
      </main>

      {/* 3. Footer */}
      <StudentFooter />
    </div>
  );
}
