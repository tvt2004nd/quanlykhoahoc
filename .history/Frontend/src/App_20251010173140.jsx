import React from "react";
import { Routes, Route } from "react-router-dom";

// =================================
// 1. IMPORT CÁC TRANG AUTH (Login, Register)
// Lưu ý: Đã sửa đường dẫn import để phù hợp với cấu trúc thư mục thực tế
// =================================
import Login from "./View/Login.jsx";
import Register from "./View/Register.jsx";

// =================================
// 2. IMPORT CÁC TRANG ADMIN
// =================================
import AdminLayout from "./View/admin/layouts/AdminLayout.jsx";
import AdminDashboard from "./View/admin/pages/Dashboard.jsx"; // Đổi tên thành AdminDashboard để tránh trùng lặp
import AdminStudents from "./View/admin/pages/Students.jsx";
import AdminTeachers from "./View/admin/pages/Teachers.jsx";
import AdminCourses from "./View/admin/pages/Courses.jsx";
import AdminStatistics from "./View/admin/pages/Statistics.jsx";

// =================================
// 3. IMPORT CÁC TRANG STUDENT (FRONTEND)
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
import Dashboard from "./View/teacher/pages/Dashboard.jsx";
import MyCoursesTh from "./View/teacher/pages/MyCoursesTh.jsx";
import Lessons from "./View/teacher/pages/Lessons.jsx";
import ProfileTh from "./View/teacher/pages/Profile.jsx";
import CourseForm from "./View/teacher/pages/CourseForm.jsx";

function App() {
  return (
    <Routes>
      {/* =================================
         1. AUTH ROUTES (Login, Register, Reset)
         ================================= */}
      <Route path="/" element={<Login />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/reset-password" element={<Login />} />{" "}
      {/* =================================
         2. STUDENT ROUTES (FRONTEND)
         ================================= */}
      <Route path="/student" element={<StudentLayout />}>
        {/* Trang chủ Frontend (Mặc định khi truy cập /student) */}
        <Route index element={<HomePage />} />

        {/* Chi tiết khóa học (cần tham số ID) */}
        <Route path="course/:courseId" element={<CourseDetail />} />

        {/* Các trang quản lý tài khoản của học viên */}
        <Route path="my-courses" element={<MyCourses />} />
        <Route path="cart" element={<Cart />} />
        <Route path="profile" element={<Profile />} />
        <Route path="payment-history" element={<PaymentHistory />} />
      </Route>
      {/* =================================
         3. ADMIN ROUTES (BACKEND)
         ================================= */}
      <Route path="/admin" element={<AdminLayout />}>
        {/* Trang Dashboard Admin (Mặc định khi truy cập /admin) */}
        <Route index element={<AdminDashboard />} />

        {/* Các trang quản lý Admin khác */}
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="courses" element={<AdminCourses />} />
        <Route path="students" element={<AdminStudents />} />
        <Route path="teachers" element={<AdminTeachers />} />
        <Route path="statistics" element={<AdminStatistics />} />
      </Route>
      {/* =================================
   4. TEACHER ROUTES (GIẢNG VIÊN)
   ================================= */}
      <Route path="/teacher" element={<TeacherLayout />}>
        {/* Trang mặc định khi vào /teacher */}
        <Route index element={<Dashboard />} />

        {/* Các trang con của teacher */}
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="courses" element={<MyCoursesTh />} />
        <Route path="lessons" element={<Lessons />} />
        <Route path="profile" element={<ProfileTh />} />
        <Route path="course-form" element={<CourseForm />} />
      </Route>
      {/* =================================
         4. FALLBACK ROUTE (404)
         ================================= */}
      <Route path="*" element={<h1>404 - Không tìm thấy trang</h1>} />
    </Routes>
  );
}

export default App;
