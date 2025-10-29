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
        <Outlet />
      </main>
      <TeacherFooter />
    </div>
  );
}
