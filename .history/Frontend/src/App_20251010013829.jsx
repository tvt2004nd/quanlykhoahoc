// src/App.js

import React from "react";
import { Routes, Route } from "react-router-dom";

// =================================
// 1. IMPORT CÁC TRANG AUTH (Login, Register)
// =================================
import Login from "./View/Login.jsx";
import Register from "./View/Register.jsx";

// =================================
// 2. IMPORT CÁC TRANG ADMIN
// =================================
import AdminLayout from "./View/admin/layouts/AdminLayout.jsx";
import AdminDashboard from "./View/admin/pages/Dashboard.jsx";
import AdminStudents from "./View/admin/pages/Students.jsx";
import AdminTeachers from "./View/admin/pages/Teachers.jsx";
import AdminCourses from "./View/admin/pages/Courses.jsx";
import AdminStatistics from "./View/admin/pages/Statistics.jsx";

// =================================
// 3. IMPORT CÁC TRANG STUDENT
// =================================
import StudentLayout from "./View/student/layouts/StudentLayout.jsx";
import HomePage from "./View/student/pages/HomePage.jsx";
import CourseDetail from "./View/student/pages/CourseDetail.jsx";
import MyCourses from "./View/student/pages/MyCourses.jsx";
import Cart from "./View/student/pages/Cart.jsx";
import Profile from "./View/student/pages/Profile.jsx";
import PaymentHistory from "./View/student/pages/PaymentHistory.jsx";

// =================================
// 4. IMPORT CÁC TRANG TEACHER
// =================================
import TeacherLayout from "./View/teacher/layouts/TeacherLayout.jsx";
import TeacherDashboard from "./View/teacher/pages/Dashboard.jsx";
import TeacherMyCourses from "./View/teacher/pages/MyCourses.jsx";
import TeacherCourseForm from "./View/teacher/pages/CourseForm.jsx";
import TeacherLessons from "./View/teacher/pages/Lessons.jsx";
import TeacherProfile from "./View/teacher/pages/Profile.jsx";

function App() {
  return (
    <Routes>
      {/* I. AUTH ROUTES (Login, Register, Reset) */}
      <Route path="/" element={<Login />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/reset-password" element={<Login />} />

      {/* II. STUDENT ROUTES */}
      <Route path="/student" element={<StudentLayout />}>
        <Route index element={<HomePage />} />
        <Route path="course/:courseId" element={<CourseDetail />} />
        <Route path="my-courses" element={<MyCourses />} />
        <Route path="cart" element={<Cart />} />
        <Route path="profile" element={<Profile />} />
        <Route path="payment-history" element={<PaymentHistory />} />
      </Route>

      {/* III. TEACHER ROUTES */}
      <Route path="/teacher" element={<TeacherLayout />}>
        <Route index element={<TeacherDashboard />} />
        <Route path="dashboard" element={<TeacherDashboard />} />

        {/* Quản lý Khóa học */}
        <Route path="courses" element={<TeacherMyCourses />} />
        <Route path="courses/new" element={<TeacherCourseForm />} />
        <Route path="courses/edit/:courseId" element={<TeacherCourseForm />} />
        <Route path="courses/:courseId/lessons" element={<TeacherLessons />} />

        {/* Hồ sơ cá nhân */}
        <Route path="profile" element={<TeacherProfile />} />
      </Route>

      {/* IV. ADMIN ROUTES */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="courses" element={<AdminCourses />} />
        <Route path="students" element={<AdminStudents />} />
        <Route path="teachers" element={<AdminTeachers />} />
        <Route path="statistics" element={<AdminStatistics />} />
      </Route>

      {/* V. FALLBACK ROUTE */}
      <Route path="*" element={<h1>404 - Không tìm thấy trang</h1>} />
    </Routes>
  );
}

export default App;
