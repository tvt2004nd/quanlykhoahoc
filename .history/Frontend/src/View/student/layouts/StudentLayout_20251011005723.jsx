import React from "react";
import { Outlet } from "react-router-dom";
import StudentHeader from "../components/StudentHeader";
import StudentFooter from "../components/StudentFooter";
// import StudentSidebar from "../components/StudentSidebar"; // Bỏ Sidebar cho bố cục này
import "./StudentLayout.css";

export default function StudentLayout() {
  return (
    <div className="student-layout-wrapper">
      <StudentHeader />
      <main className="student-main-content">
        <Outlet />
      </main>
      <StudentFooter />
    </div>
  );
}
