import React, { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { apiFetch } from "../../../utils/api";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./CourseDetailStudent.css"; // CSS riêng cho Student Course Detail
import Swal from "sweetalert2";

export default function StudentCourseDetail() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [selectedLesson, setSelectedLesson] = useState(null); // State mới cho bài học đang chọn
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const blobUrlRef = useRef(null);

  const getFullVideoUrl = useCallback((relativePath) => {
    if (!relativePath) return null;
    if (relativePath.startsWith("blob:") || relativePath.startsWith("http")) {
      return relativePath;
    }
    // Adjust this base URL if your backend serves videos from a different path
    return `http://localhost:8080${relativePath}`;
  }, []);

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

      // Fetch teacher info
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

      // Automatically select the first lesson if available
      if (lessonsData.length > 0) {
        setSelectedLesson(lessonsData[0]);
      }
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
    return () => {
      // Clean up blob URL if any was created (though not directly used here with absolute paths)
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }
    };
  }, [courseId, fetchCourseDetails]);

  // Handle lesson selection
  const handleLessonSelection = (lesson) => {
    setSelectedLesson(lesson);
  };

  if (loading) {
    return (
      <div className="student-course-detail-wrapper student-loading-state">
        <div className="student-loading-spinner">
          <i className="fas fa-spinner fa-spin fa-3x"></i>
          <p>Đang tải chi tiết khóa học...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="student-course-detail-wrapper student-error-state">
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
      <div className="student-course-detail-wrapper student-no-data-state">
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

  // Determine background image for hero section
  const heroStyle = course.image
    ? { backgroundImage: `url(http://localhost:8080/uploads/${course.image})` }
    : {
        backgroundImage: `linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)`,
      };

  return (
    <div className="student-course-detail-wrapper">
      <header className="student-course-hero-section" style={heroStyle}>
        <div className="student-course-hero-overlay"></div>{" "}
        {/* For gradient/darkening */}
        <div className="student-course-hero-content">
          <h1 className="student-page-title">{course.name}</h1>
          <p className="student-course-subtitle">
            <i className="fas fa-chalkboard-teacher"></i> Giáo viên:{" "}
            <strong>{course.teacherName || "Đang cập nhật"}</strong>
          </p>
          <div className="student-course-rating">
            <i className="fas fa-star"></i> {course.rating?.toFixed(1) || "N/A"}
            <span> ({course.comments?.length || 0} đánh giá)</span>
          </div>
          <p className="student-course-hero-description">
            {course.description && course.description.length > 200
              ? course.description.substring(0, 200) + "..."
              : course.description}
          </p>
        </div>
      </header>

      <div className="student-course-detail-container">
        <div className="student-lessons-content-grid">
          {/* Left Panel: Course Info and Lesson List */}
          <div className="student-lessons-sidebar">
            <div className="student-course-info-card">
              <h3>{course.name}</h3>
              <p className="student-course-sidebar-description">
                {course.description}
              </p>
            </div>

            <div className="student-lesson-list-card">
              <div className="student-lesson-list-card-header">
                <h4>
                  <i className="fas fa-list-alt"></i> Danh sách bài học (
                  {lessons.length})
                </h4>
              </div>

              {lessons.length === 0 ? (
                <p className="student-no-lessons-message">
                  Chưa có bài học nào trong khóa học này.
                </p>
              ) : (
                <ul className="student-lesson-items-nav">
                  {lessons.map((lesson) => (
                    <li
                      key={lesson.id}
                      className={`student-lesson-item-nav ${
                        selectedLesson && selectedLesson.id === lesson.id
                          ? "active"
                          : ""
                      }`}
                      onClick={() => handleLessonSelection(lesson)}
                    >
                      <span
                        className="student-lesson-title-clickable"
                        title={lesson.title}
                      >
                        <i
                          className="fas fa-play-circle"
                          style={{ marginRight: "10px" }}
                        ></i>
                        {lesson.title}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Right Panel: Video Player and Comments */}
          <div className="student-lessons-main-content">
            <div className="student-video-player-section">
              {selectedLesson ? (
                <>
                  <h2>{selectedLesson.title}</h2>
                  {selectedLesson.videoUrl ? (
                    <div className="student-video-wrapper">
                      <video
                        controls
                        className="student-lesson-video"
                        key={selectedLesson.id} // Key ensures video re-renders when lesson changes
                        autoPlay
                      >
                        <source
                          src={getFullVideoUrl(selectedLesson.videoUrl)}
                          type="video/mp4"
                        />
                        Trình duyệt của bạn không hỗ trợ thẻ video.
                      </video>
                    </div>
                  ) : (
                    <div className="student-no-video-message">
                      <p>Bài học này chưa có video.</p>
                      <img
                        src="https://via.placeholder.com/600x350/e0e0e0/ffffff?text=No+Video+Available"
                        alt="No video"
                        aria-label="No video available"
                      />
                    </div>
                  )}
                </>
              ) : (
                <div className="student-no-lesson-selected">
                  <h2>Chọn một bài học để xem</h2>
                  <p>
                    Vui lòng chọn một bài học từ danh sách bên trái để hiển thị
                    video.
                  </p>
                  <img
                    src="https://via.placeholder.com/600x350/dbe9f5/5624d0?text=Select+a+lesson"
                    alt="Select lesson"
                    aria-label="Select a lesson from the list"
                  />
                </div>
              )}
            </div>

            {/* Comments and Reviews Section - Kept similar to original, but fits new grid */}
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
                      <p className="student-comment-content">
                        {comment.content}
                      </p>
                      <span className="student-comment-date">
                        {new Date(
                          comment.date || Date.now()
                        ).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="student-no-comments-message">
                  <i className="fas fa-comment-dots fa-3x"></i>
                  <p>
                    Chưa có bình luận nào cho khóa học này. Hãy là người đầu
                    tiên!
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
      </div>
    </div>
  );
}
