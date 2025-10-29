import React from "react";
import { Outlet } from "react-router-dom";
import TeacherHeader from "../components/TeacherHeader";
import TeacherSidebar from "../components/TeacherSidebar";
import TeacherFooter from "../components/TeacherFooter";
import "./TeacherLayout.css";

export default function TeacherLayout() {
  return (
    <div className="teacher-layout">
      <TeacherHeader />
      <div className="teacher-body">
        <TeacherSidebar />
        <main className="teacher-content">
          <Outlet />
        </main>
      </div>
      <TeacherFooter />
    </div>
  );
}
