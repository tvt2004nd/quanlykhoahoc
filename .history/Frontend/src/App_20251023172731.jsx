import React from "react";
import { Routes, Route } from "react-router-dom";
import Login from "./View/Login.jsx";
import Register from "./View/Register.jsx";

// Layouts + pages
import AdminLayout from "./View/admin/layouts/AdminLayout.jsx";
import AdminDashboard from "./View/admin/pages/Dashboard.jsx";
import AdminStudents from "./View/admin/pages/Students.jsx";
import AdminTeachers from "./View/admin/pages/Teachers.jsx";
import AdminCourses from "./View/admin/pages/Courses.jsx";
import AdminLessons from "./View/admin/pages/LessonAdmin.jsx";
import AdminPayments from "./View/admin/pages/AdminPayments.jsx";

import StudentLayout from "./View/student/layouts/StudentLayout.jsx";
import HomePage from "./View/student/pages/HomePage.jsx";
import CourseDetail from "./View/student/pages/CourseDetail.jsx";
import MyCourses from "./View/student/pages/MyCourses.jsx";
import Cart from "./View/student/pages/Cart.jsx";
import Profile from "./View/student/pages/Profile.jsx";
import PaymentHistory from "./View/student/pages/PaymentHistory.jsx";

import TeacherLayout from "./View/teacher/layouts/TeacherLayout.jsx";
import Dashboard from "./View/teacher/pages/Dashboard.jsx";
import MyCoursesTh from "./View/teacher/pages/MyCoursesTh.jsx";
import Lessons from "./View/teacher/pages/Lessons.jsx";
import ProfileTh from "./View/teacher/pages/Profile.jsx";
import CourseForm from "./View/teacher/pages/CourseForm.jsx";
import TeacherPromotions from "./View/teacher/pages/TeacherPromotions.jsx"; // Import the new promotions component
import StudentsListForTeacher from "./View/teacher/pages/StudentsListForTeacher.jsx"; // Tạo file này ở bước sau
import ProtectedRoute from "./View/components/ProtectedRoute.jsx";

function App() {
  return (
    <Routes>
      {/* AUTH ROUTES */}
      <Route path="/" element={<Login />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* STUDENT */}
      <Route
        path="/student"
        element={
          <ProtectedRoute allowedRoles={["ROLE_STUDENT"]}>
            <StudentLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<HomePage />} />
        <Route path="dashboard" element={<HomePage />} />

        <Route path="course/:courseId" element={<CourseDetail />} />
        <Route path="my-courses" element={<MyCourses />} />
        <Route path="cart" element={<Cart />} />
        <Route path="profile" element={<Profile />} />
        <Route path="payment-history" element={<PaymentHistory />} />
      </Route>

      {/* ADMIN */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["ROLE_ADMIN"]}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="courses" element={<AdminCourses />} />
        <Route path="lessons" element={<AdminLessons />} />
        <Route path="students" element={<AdminStudents />} />
        <Route path="teachers" element={<AdminTeachers />} />
        <Route path="payments" element={<AdminPayments />} />{" "}
        <Route path="course/:courseId/lessons" element={<AdminLessons />} />
      </Route>

      {/* TEACHER */}
      <Route
        path="/teacher"
        element={
          <ProtectedRoute allowedRoles={["ROLE_TEACHER"]}>
            <TeacherLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="courses" element={<MyCoursesTh />} />
        <Route path="lessons" element={<Lessons />} />
        {/* New route for lessons within a specific course */}
        <Route path="course/:courseId/lessons" element={<Lessons />} />
        <Route path="profile" element={<ProfileTh />} />
        <Route path="course-form" element={<CourseForm />} />
        <Route path="promotions" element={<TeacherPromotions />} />{" "}
        <Route path="students" element={<StudentsListForTeacher />} />
        {/* Thêm Route cho Khuyến Mãi */}
      </Route>

      {/* 404 */}
      <Route path="*" element={<h1>404 - Không tìm thấy trang</h1>} />
    </Routes>
  );
}

export default App;
