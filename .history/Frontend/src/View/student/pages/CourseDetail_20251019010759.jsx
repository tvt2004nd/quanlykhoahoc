import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom"; // <<-- ADDED Link HERE
import { apiFetch } from "../../../utils/api"; // Đảm bảo đường dẫn đúng
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./CourseDetailStudent.css"; // CSS riêng cho Student Course Detail
import Swal from "sweetalert2";

export default function StudentCourseDetail() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCourseDetails = useCallback(async () => {
    setLoading(true);
    setError(null);
    const token = localStorage.getItem("token");

    if (!token) {
      setError("Bạn cần đăng nhập để xem chi tiết khóa học.");
      setLoading(false);
      navigate("/login");
      return;
    }

    try {
      // Fetch course details
      const courseData = await apiFetch(`/student/course/${courseId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // Fetch teacher info (if needed, example from MyCoursesSV)
      let teacherName = "Đang cập nhật";
      try {
        const teacherData = await apiFetch(
          `/student/course/teacher/${courseId}`
        );
        teacherName = teacherData.fullName;
      } catch (teacherError) {
        console.warn(
          `Không thể lấy thông tin giáo viên cho khóa học ID ${courseId}:`,
          teacherError
        );
      }
      setCourse({ ...courseData, teacherName });

      // Fetch lessons for the course
      const lessonsData = await apiFetch(
        `/student/course/${courseId}/lessons`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setLessons(lessonsData);
    } catch (err) {
      console.error("Lỗi khi tải chi tiết khóa học cho Student:", err);
      if (err.message.includes("401")) {
        setError("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
        localStorage.removeItem("token");
        navigate("/login");
      } else {
        setError(err.message || "Không thể tải chi tiết khóa học.");
      }
      Swal.fire({
        title: "Lỗi!",
        text: err.message || "Không thể tải dữ liệu khóa học.",
        icon: "error",
        confirmButtonColor: "#e63757",
      });
    } finally {
      setLoading(false);
    }
  }, [courseId, navigate]);

  useEffect(() => {
    if (courseId) {
      fetchCourseDetails();
    }
  }, [courseId, fetchCourseDetails]);

  if (loading) {
    return (
      <div className="student-course-detail-container student-loading-state">
        <div className="student-loading-spinner">
          <i className="fas fa-spinner fa-spin fa-3x"></i>
          <p>Đang tải chi tiết khóa học...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="student-course-detail-container student-error-state">
        <h1 className="student-page-title">
          <i className="fas fa-book-open"></i> Chi tiết khóa học
        </h1>
        <div className="student-error-message-box">
          <i className="fas fa-exclamation-triangle fa-2x"></i>
          <p>{error}</p>
          {error.includes("đăng nhập lại") && (
            <button
              className="student-btn-primary"
              onClick={() => navigate("/login")}
            >
              Đăng nhập ngay
            </button>
          )}
          <button
            className="student-btn-secondary"
            onClick={() => navigate("/student/my-courses")}
            style={{ marginLeft: "10px" }}
          >
            Quay lại Khóa học của tôi
          </button>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="student-course-detail-container student-no-data-state">
        <h1 className="student-page-title">
          <i className="fas fa-book-open"></i> Chi tiết khóa học
        </h1>
        <div className="student-no-data-message">
          <i className="fas fa-exclamation-circle fa-4x"></i>
          <h2>Không tìm thấy khóa học này.</h2>
          <p>Mã khóa học không hợp lệ hoặc không tồn tại.</p>
          <button
            className="student-btn-primary"
            onClick={() => navigate("/student/my-courses")}
          >
            Quay lại Khóa học của tôi
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="student-course-detail-wrapper">
      <div className="student-course-detail-container">
        <div className="student-course-detail-header">
          <img
            src={
              course.image
                ? `http://localhost:8080/uploads/${course.image}`
                : "https://via.placeholder.com/1200x400?text=Course+Image"
            }
            alt={course.name}
            className="student-course-hero-image"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src =
                "https://via.placeholder.com/1200x400?text=Course+Image";
            }}
          />
          <div className="student-course-header-content">
            <h1 className="student-page-title">{course.name}</h1>
            <p className="student-course-subtitle">
              <i className="fas fa-chalkboard-teacher"></i> Giáo viên:{" "}
              <strong>{course.teacherName || "Đang cập nhật"}</strong>
            </p>
            <div className="student-course-rating">
              <i className="fas fa-star"></i>{" "}
              {course.rating?.toFixed(1) || "N/A"}
              <span> ({course.comments?.length || 0} đánh giá)</span>
            </div>
          </div>
        </div>

        <div className="student-course-main-content">
          {/* Left Section: Course Description and Lessons */}
          <div className="student-course-info-section">
            <h2 className="student-section-title">
              <i className="fas fa-info-circle"></i> Giới thiệu khóa học
            </h2>
            <p className="student-course-description">{course.description}</p>

            <h2 className="student-section-title student-lessons-title">
              <i className="fas fa-list-alt"></i> Nội dung khóa học (
              {lessons.length} bài)
            </h2>
            {lessons.length === 0 ? (
              <div className="student-no-lessons-message">
                <i className="fas fa-exclamation-circle"></i>
                <p>Khóa học này chưa có bài học nào được thêm.</p>
              </div>
            ) : (
              <ul className="student-lesson-list">
                {lessons.map((lesson) => (
                  <li key={lesson.id} className="student-lesson-item">
                    <span className="student-lesson-icon">
                      <i className="fas fa-play-circle"></i>
                    </span>
                    <span className="student-lesson-title">{lesson.title}</span>
                    <Link
                      to={`/student/course/${course.id}/lesson/${lesson.id}`}
                      className="student-view-lesson-btn"
                      title="Xem bài học"
                    >
                      <i className="fas fa-eye"></i> Xem
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Right Section: Action Card (Placeholder for now, or display if not bought) */}
          <div className="student-course-action-card">
            <div className="student-price-box">
              <span className="student-price-label">Giá khóa học:</span>
              <span className="student-price-value">
                {course.price?.toLocaleString() || "N/A"} VND
              </span>
            </div>
            {/* Example: If course is not bought, show "Enroll" button */}
            <button className="student-modern-action-btn student-enroll-btn">
              <i className="fas fa-check-circle"></i> Đã đăng ký
            </button>
            <button
              className="student-modern-action-btn student-back-to-mycourses-btn"
              onClick={() => navigate("/student/my-courses")}
            >
              <i className="fas fa-arrow-left"></i> Về khóa học của tôi
            </button>

            {/* Placeholder for future features like "Download Materials" */}
            <div className="student-additional-actions">
              <h4 className="student-additional-actions-title">
                Tài nguyên bổ sung
              </h4>
              <p>
                Tài liệu khóa học, bài tập thực hành sẽ được cung cấp trong từng
                bài học cụ thể.
              </p>
            </div>
          </div>
        </div>

        {/* Comments and Reviews Section */}
        <div className="student-comments-section">
          <h2 className="student-section-title">
            <i className="fas fa-comments"></i> Bình luận & Đánh giá (
            {course.comments?.length || 0})
          </h2>
          {course.comments && course.comments.length > 0 ? (
            <div className="student-comment-list">
              {course.comments.map((comment) => (
                <div key={comment.id} className="student-comment-item">
                  <div className="student-comment-header">
                    <strong className="student-comment-user">
                      {comment.user}
                    </strong>
                    <span className="student-comment-rating">
                      {comment.rating} <i className="fas fa-star"></i>
                    </span>
                  </div>
                  <p className="student-comment-content">{comment.content}</p>
                  <span className="student-comment-date">
                    {new Date(comment.date || Date.now()).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="student-no-comments-message">
              <i className="fas fa-comment-dots fa-3x"></i>
              <p>
                Chưa có bình luận nào cho khóa học này. Hãy là người đầu tiên!
              </p>
            </div>
          )}
          {/* Simple Comment Form (can be expanded) */}
          <div className="student-add-comment-form">
            <h4 className="student-add-comment-title">
              Thêm bình luận của bạn
            </h4>
            <textarea
              className="student-comment-textarea"
              placeholder="Viết bình luận của bạn về khóa học..."
            ></textarea>
            <div className="student-comment-form-footer">
              <select className="student-rating-select">
                <option value="">Chọn đánh giá</option>
                <option value="5">5 Sao</option>
                <option value="4">4 Sao</option>
                <option value="3">3 Sao</option>
                <option value="2">2 Sao</option>
                <option value="1">1 Sao</option>
              </select>
              <button className="student-btn-primary">Gửi bình luận</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
