// src/components/admin/CourseDetailAdmin/CourseDetailAdmin.js
import React, { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2";
import "./CourseDetailAdmin.css"; // Tạo file CSS này sau

function CourseDetailAdmin() {
  const { id } = useParams(); // Lấy ID khóa học từ URL
  const [course, setCourse] = useState(null);
  const [teacher, setTeacher] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const getFullImageUrl = useCallback((imageFilename) => {
    if (!imageFilename) return null;
    return `http://localhost:8080/uploads/${imageFilename}`;
  }, []);

  const fetchCourseDetails = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const courseData = await apiFetch(`/admin/courses/${id}`); // Giả định có API để lấy chi tiết 1 khóa học
      setCourse(courseData);

      try {
        const teacherUser = await apiFetch(
          `/admin/course/teacher/${courseData.id}`
        );
        setTeacher(teacherUser);
      } catch (teacherErr) {
        console.warn(
          `Could not fetch teacher for course ${courseData.id}:`,
          teacherErr
        );
        setTeacher(null);
      }
    } catch (err) {
      console.error("Lỗi khi tải chi tiết khóa học:", err);
      setError(err.message || "Không thể tải chi tiết khóa học.");
      Swal.fire({
        title: "Lỗi!",
        text: err.message || "Không thể tải chi tiết khóa học.",
        icon: "error",
        confirmButtonColor: "#e63757",
      });
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchCourseDetails();
  }, [fetchCourseDetails]);

  if (loading) {
    return (
      <div className="course-detail-admin-container loading-state">
        <div className="spinner"></div>
        <p>Đang tải chi tiết khóa học...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="course-detail-admin-container error-state">
        Lỗi: {error}. Vui lòng thử lại.
        <Link to="/admin/courses" className="btn-back-to-list">
          Quay lại danh sách khóa học
        </Link>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="course-detail-admin-container no-course-found">
        Không tìm thấy khóa học này.
        <Link to="/admin/courses" className="btn-back-to-list">
          Quay lại danh sách khóa học
        </Link>
      </div>
    );
  }

  return (
    <div className="course-detail-admin-container">
      <Link to="/admin/courses" className="btn-back">
        &larr; Quay lại danh sách khóa học
      </Link>
      <h1>Chi tiết Khóa học: {course.name}</h1>

      <div className="course-detail-card">
        <div className="course-image-wrapper">
          {course.image ? (
            <img
              src={getFullImageUrl(course.image)}
              alt={course.name}
              className="course-detail-image"
            />
          ) : (
            <div className="no-image-placeholder-detail">Không có ảnh</div>
          )}
        </div>
        <div className="course-info">
          <p>
            <strong>ID:</strong> {course.id}
          </p>
          <p>
            <strong>Mô tả:</strong> {course.description}
          </p>
          <p>
            <strong>Giá:</strong> {course.price?.toLocaleString("vi-VN")} VNĐ
          </p>
          <p>
            <strong>Loại:</strong> {course.category}
          </p>
          <p>
            <strong>Giáo viên:</strong> {teacher ? teacher.name : "N/A"}{" "}
            {teacher && teacher.email && `(${teacher.email})`}
          </p>
          <p>
            <strong>Trạng thái:</strong>{" "}
            <span
              className={`status-badge status-${course.status?.toLowerCase()}`}
            >
              {course.status}
            </span>
          </p>
          {course.promotion && (
            <div className="promotion-info">
              <h3>Thông tin khuyến mãi:</h3>
              <p>
                <strong>Tên khuyến mãi:</strong> {course.promotion.name}
              </p>
              <p>
                <strong>Giá trị giảm giá:</strong>{" "}
                {course.promotion.discount_value}%
              </p>
              <p>
                <strong>Ngày bắt đầu:</strong>{" "}
                {new Date(course.promotion.start_date).toLocaleDateString()}
              </p>
              <p>
                <strong>Ngày kết thúc:</strong>{" "}
                {new Date(course.promotion.end_date).toLocaleDateString()}
              </p>
            </div>
          )}

          {/* Bạn có thể thêm các thông tin khác như comments, enrollments, lessons nếu cần */}
          {course.comments && course.comments.length > 0 && (
            <div className="course-comments">
              <h3>Bình luận:</h3>
              <ul>
                {course.comments.map((comment, index) => (
                  <li key={index}>"{comment.content}"</li>
                ))}
              </ul>
            </div>
          )}

          {course.lessons && course.lessons.length > 0 && (
            <div className="course-lessons">
              <h3>Bài học:</h3>
              <ul>
                {course.lessons.map((lesson) => (
                  <li key={lesson.id}>{lesson.name}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      <div className="course-actions-bottom">
        <Link
          to={`/admin/course/${course.id}/edit`}
          className="btn-action btn-edit-course"
        >
          Chỉnh sửa khóa học
        </Link>
        {/* Các nút hành động khác nếu cần */}
      </div>
    </div>
  );
}

export default CourseDetailAdmin;
