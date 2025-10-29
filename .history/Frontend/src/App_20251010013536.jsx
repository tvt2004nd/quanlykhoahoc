// src/App.js

import React from "react";
import { Routes, Route } from "react-router-dom";

// 1. AUTH PAGES
import Login from "./View/Login.jsx";
import Register from "./View/Register.jsx";

// 2. ADMIN PAGES
import AdminLayout from "./View/admin/layouts/AdminLayout.jsx";
import AdminDashboard from "./View/admin/pages/Dashboard.jsx";
import AdminStudents from "./View/admin/pages/Students.jsx";
import AdminTeachers from "./View/admin/pages/Teachers.jsx";
import AdminCourses from "./View/admin/pages/Courses.jsx";
import AdminStatistics from "./View/admin/pages/Statistics.jsx";

// 3. STUDENT PAGES
import StudentLayout from "./View/student/layouts/StudentLayout.jsx";
import HomePage from "./View/student/pages/HomePage.jsx";
import CourseDetail from "./View/student/pages/CourseDetail.jsx";
import MyCourses from "./View/student/pages/MyCourses.jsx";
import Cart from "./View/student/pages/Cart.jsx";
import Profile from "./View/student/pages/Profile.jsx";
import PaymentHistory from "./View/student/pages/PaymentHistory.jsx";

// 4. TEACHER PAGES (Mới cập nhật)
import TeacherLayout from "./View/teacher/layouts/TeacherLayout.jsx";
import TeacherDashboard from "./View/teacher/pages/Dashboard.jsx"; // Dashboard
import TeacherMyCourses from "./View/teacher/pages/MyCourses.jsx"; // Quản lý Khóa học (Danh sách)
import TeacherCourseForm from "./View/teacher/pages/CourseForm.jsx"; // Form Tạo/Sửa
import TeacherLessons from "./View/teacher/pages/Lessons.jsx"; // Quản lý Bài học
import TeacherProfile from "./View/teacher/pages/Profile.jsx"; // Hồ sơ

function App() {
  return (
    <Routes>
      {/* AUTH ROUTES */}
      <Route path="/" element={<Login />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/reset-password" element={<Login />} />

      {/* STUDENT ROUTES */}
      <Route path="/student" element={<StudentLayout />}>
        <Route index element={<HomePage />} />
        <Route path="course/:courseId" element={<CourseDetail />} />
        <Route path="my-courses" element={<MyCourses />} />
        <Route path="cart" element={<Cart />} />
        <Route path="profile" element={<Profile />} />
        <Route path="payment-history" element={<PaymentHistory />} />
      </Route>

      {/* TEACHER ROUTES - Cấu hình mới */}
      <Route path="/teacher" element={<TeacherLayout />}>
        <Route index element={<TeacherDashboard />} />
        <Route path="dashboard" element={<TeacherDashboard />} />

        {/* Quản lý Khóa học: Danh sách */}
        <Route path="courses" element={<TeacherMyCourses />} />

        {/* Quản lý Khóa học: Tạo mới */}
        <Route path="courses/new" element={<TeacherCourseForm />} />

        {/* Quản lý Khóa học: Sửa chi tiết */}
        <Route path="courses/edit/:courseId" element={<TeacherCourseForm />} />

        {/* Quản lý Bài học & Quiz (Áp dụng cho khóa học có ID) */}
        <Route path="courses/:courseId/lessons" element={<TeacherLessons />} />

        {/* Hồ sơ cá nhân */}
        <Route path="profile" element={<TeacherProfile />} />
      </Route>

      {/* ADMIN ROUTES */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="courses" element={<AdminCourses />} />
        <Route path="students" element={<AdminStudents />} />
        <Route path="teachers" element={<AdminTeachers />} />
        <Route path="statistics" element={<AdminStatistics />} />
      </Route>

      {/* FALLBACK ROUTE */}
      <Route path="*" element={<h1>404 - Không tìm thấy trang</h1>} />
    </Routes>
  );
}

export default App;
