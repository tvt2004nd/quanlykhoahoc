import React, { useEffect, useState, useCallback } from "react";
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2";
import { Link } from "react-router-dom";
import "./CoursesAdmin.css"; // Ensure this CSS file exists and is linked

function CoursesAdmin() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Function to get the full URL for course images
  const getFullImageUrl = useCallback((imageFilename) => {
    if (!imageFilename) return null;
    return `http://localhost:8080/uploads/images/${imageFilename}`; // Adjust this path if your backend serves images differently
  }, []);

  const fetchAllCourses = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiFetch("/admin/courses");
      setCourses(data.courses || data); // Adjust based on actual backend response structure (expecting List<Courses>)
      // REMOVED: Swal.fire success alert here
    } catch (err) {
      console.error("Lỗi khi tải danh sách khóa học cho Admin:", err);
      setError(err.message || "Không thể tải danh sách khóa học.");
      Swal.fire({
        title: "Lỗi!",
        text: err.message || "Không thể tải danh sách khóa học.",
        icon: "error",
        confirmButtonColor: "#e63757",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllCourses();
  }, [fetchAllCourses]);

  const handleDeleteCourse = async (courseId, courseName) => {
    Swal.fire({
      title: "Bạn có chắc chắn muốn xóa?",
      text: `Bạn sắp xóa khóa học "${courseName}". Thao tác này không thể hoàn tác!`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Vâng, xóa nó!",
      cancelButtonText: "Hủy bỏ",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await apiFetch(`/teacher/course/${courseId}`, {
            // Reusing teacher's delete endpoint
            method: "DELETE",
          });
          Swal.fire({
            title: "Đã xóa!",
            text: `Khóa học "${courseName}" đã được xóa thành công.`,
            icon: "success",
            confirmButtonColor: "#5624d0",
            timer: 2000,
            timerProgressBar: true,
          });
          fetchAllCourses(); // Re-fetch the list to update UI
        } catch (err) {
          console.error("Lỗi khi xóa khóa học:", err);
          Swal.fire({
            title: "Lỗi!",
            text: err.message || "Không thể xóa khóa học. Vui lòng thử lại.",
            icon: "error",
            confirmButtonColor: "#e63757",
          });
        }
      }
    });
  };

  const handleConfirmCourse = async (courseId, courseName) => {
    Swal.fire({
      title: "Xác nhận Khóa học?",
      text: `Bạn có muốn kích hoạt khóa học "${courseName}" không?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#28a745",
      cancelButtonColor: "#d33",
      confirmButtonText: "Xác nhận!",
      cancelButtonText: "Hủy",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await apiFetch(`/admin/confirm/course/${courseId}`, {
            method: "POST",
          });
          Swal.fire({
            title: "Đã xác nhận!",
            text: `Khóa học "${courseName}" đã được kích hoạt.`,
            icon: "success",
            confirmButtonColor: "#5624d0",
            timer: 2000,
            timerProgressBar: true,
          });
          fetchAllCourses(); // Re-fetch the list to update UI
        } catch (err) {
          console.error("Lỗi khi xác nhận khóa học:", err);
          Swal.fire({
            title: "Lỗi!",
            text:
              err.message || "Không thể xác nhận khóa học. Vui lòng thử lại.",
            icon: "error",
            confirmButtonColor: "#e63757",
          });
        }
      }
    });
  };

  if (loading) {
    return (
      <div className="admin-courses-container loading-state">
        <div className="spinner"></div>
        <p>Đang tải danh sách khóa học...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-courses-container error-state">
        Lỗi: {error}. Vui lòng thử lại.
      </div>
    );
  }

  return (
    <div className="admin-courses-container">
      <h1>Quản lý Khóa học (Admin)</h1>
      {courses.length === 0 ? (
        <p className="no-courses-message">
          Hiện chưa có khóa học nào trong hệ thống.
        </p>
      ) : (
        <div className="courses-grid">
          {courses.map((course) => (
            <div className="course-card" key={course.id}>
              {course.image ? (
                <img
                  src={getFullImageUrl(course.image)}
                  alt={course.name}
                  className="course-card-image"
                />
              ) : (
                <div className="course-card-image-placeholder">
                  Không có ảnh
                </div>
              )}
              <div className="course-card-content">
                <h3 className="course-card-title">{course.name}</h3>
                <p className="course-card-description">
                  {course.description.length > 100
                    ? course.description.substring(0, 100) + "..."
                    : course.description}
                </p>
                <div className="course-card-details">
                  <span className="course-card-price">
                    Giá: {course.price?.toLocaleString("vi-VN")} VNĐ
                  </span>
                  <span className="course-card-category">
                    Danh mục: {course.category}
                  </span>
                </div>
                <div className="course-card-status">
                  Trạng thái:{" "}
                  <span className={`status-${course.status?.toLowerCase()}`}>
                    {course.status}
                  </span>
                </div>
                <div className="course-card-actions">
                  <Link
                    to={`/admin/courses/${course.id}/lessons`}
                    className="btn-view-details"
                  >
                    Xem Chi tiết
                  </Link>
                  {course.status === "Waiting" && (
                    <button
                      className="btn-confirm-course"
                      onClick={() =>
                        handleConfirmCourse(course.id, course.name)
                      }
                    >
                      Xác nhận
                    </button>
                  )}
                  <button
                    className="btn-delete-course"
                    onClick={() => handleDeleteCourse(course.id, course.name)}
                  >
                    Xóa Khóa học
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default CoursesAdmin;
