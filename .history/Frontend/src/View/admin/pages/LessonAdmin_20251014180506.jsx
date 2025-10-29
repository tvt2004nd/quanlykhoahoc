import React, { useEffect, useState, useCallback, useRef } from "react";
import { useParams } from "react-router-dom";
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2";
import "./LessonAdmin.css"; // Create this CSS file for admin-specific styles
// You might reuse some styles from Lessons.css or create new ones for admin

const LessonAdmin = () => {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Ref để theo dõi Blob URL đã tạo để dọn dẹp (though less critical here as no file upload)
  const blobUrlRef = useRef(null);

  // Helper to get the full URL for video playback
  const getFullVideoUrl = useCallback((relativePath) => {
    if (!relativePath) return null;
    if (relativePath.startsWith("blob:") || relativePath.startsWith("http")) {
      return relativePath;
    }
    return `http://localhost:8080${relativePath}`;
  }, []);

  const fetchCourseData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch course details (from teacher endpoint, as it's just viewing)
      const courseData = await apiFetch(`/teacher/course/${courseId}`);
      setCourse(courseData);

      // Fetch lessons using the admin-specific endpoint
      const lessonsData = await apiFetch(`/admin/courses/${courseId}/lessons`);
      setLessons(lessonsData);
    } catch (err) {
      console.error("Lỗi khi tải dữ liệu khóa học và bài học cho Admin:", err);
      setError(err.message || "Không thể tải dữ liệu khóa học và bài học.");
      Swal.fire({
        title: "Lỗi!",
        text: err.message || "Không thể tải dữ liệu khóa học và bài học.",
        icon: "error",
        confirmButtonColor: "#e63757",
      });
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    if (courseId) {
      fetchCourseData();
    }
    return () => {
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }
    };
  }, [courseId, fetchCourseData]);

  useEffect(() => {
    if (lessons.length > 0) {
      let newSelected = null;
      if (selectedLesson) {
        newSelected = lessons.find((l) => l.id === selectedLesson.id);
      }
      if (!newSelected) {
        newSelected = lessons[0];
      }

      if (newSelected && newSelected.id !== selectedLesson?.id) {
        setSelectedLesson(newSelected);
      } else if (!newSelected && selectedLesson) {
        setSelectedLesson(null);
      }
    } else if (selectedLesson) {
      setSelectedLesson(null);
    }
  }, [lessons, selectedLesson]);

  const handleLessonSelection = (lesson) => {
    setSelectedLesson(lesson);
  };

  if (loading) {
    return (
      <div className="lessons-container loading-state">
        <div className="spinner"></div>
        <p>Đang tải dữ liệu khóa học và bài học...</p>
      </div>
    );
  }

  if (error) {
    return <div className="lessons-container error-state">Lỗi: {error}</div>;
  }

  if (!course) {
    return (
      <div className="lessons-container no-data-state">
        Không tìm thấy khóa học này. Vui lòng kiểm tra lại đường dẫn.
      </div>
    );
  }

  return (
    <div className="lessons-container admin-view">
      <div className="lessons-header">
        <h1>
          Xem bài học khóa học:{" "}
          <span className="course-title-highlight">{course.name}</span> (Admin)
        </h1>
      </div>

      <div className="lessons-content-grid">
        {/* Left Panel: Course Info and Lesson List */}
        <div className="lessons-sidebar">
          <div className="course-info-card">
            <h3>{course.name}</h3>
            <p className="course-sidebar-description">{course.description}</p>
          </div>

          <div className="lesson-list-card">
            <div className="lesson-list-card-header">
              <h4>Danh sách bài học</h4>
              {/* REMOVED: Add Lesson Button */}
            </div>

            {lessons.length === 0 ? (
              <p className="no-lessons-message">
                Chưa có bài học nào trong khóa học này.
              </p>
            ) : (
              <ul className="lesson-items">
                {lessons.map((lesson) => (
                  <li
                    key={lesson.id}
                    className={`lesson-item ${
                      selectedLesson && selectedLesson.id === lesson.id
                        ? "active"
                        : ""
                    }`}
                    onClick={() => handleLessonSelection(lesson)} // Clickable for selection
                  >
                    <span
                      className="lesson-title-clickable"
                      title={lesson.title}
                    >
                      {lesson.title}
                    </span>
                    {/* REMOVED: Edit and Delete Buttons */}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Right Panel: Video Player and Comments (Read-only) */}
        <div className="lessons-main-content">
          <div className="video-player-section">
            {selectedLesson ? (
              <>
                <h2>{selectedLesson.title}</h2>
                {selectedLesson.videoUrl ? (
                  <div className="video-wrapper">
                    <video
                      controls
                      className="lesson-video"
                      key={selectedLesson.id}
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
                  <div className="no-video-message">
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
              <div className="no-lesson-selected">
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

          <div className="comments-section">
            <h3>Bình luận</h3>
            <div className="comment-input admin-disabled-input">
              <textarea
                placeholder="Chức năng bình luận không khả dụng cho Admin"
                disabled
              ></textarea>
              <button disabled>Gửi bình luận</button>
            </div>
            {/* Displaying static comments for demonstration, or fetch if available */}
            <div className="comment-list">
              <div className="comment-item">
                <p>
                  <strong>Nguyen Van A:</strong> Bài học rất hay và dễ hiểu!
                </p>
                <span className="comment-date">2 ngày trước</span>
              </div>
              <div className="comment-item">
                <p>
                  <strong>Tran Thi B:</strong> Giáo viên giảng bài chi tiết quá,
                  rất thích.
                </p>
                <span className="comment-date">1 ngày trước</span>
              </div>
              <div className="comment-item">
                <p>
                  <strong>Le Van C:</strong> Có thể thêm phụ đề tiếng Việt không
                  ạ?
                </p>
                <span className="comment-date">Hôm nay</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* REMOVED: Lesson Add/Edit Form Modal */}
    </div>
  );
};

export default LessonAdmin;
