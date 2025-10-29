import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2";
import "./Lessons.css"; // Create this CSS file next

const Lessons = () => {
  const { courseId } = useParams(); // Get courseId from URL params
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCourseAndLessons = async () => {
      try {
        setLoading(true);
        // Fetch course details
        const courseData = await apiFetch(`/teacher/course/${courseId}`);
        setCourse(courseData);

        // Fetch lessons for this course
        const lessonsData = await apiFetch(
          `/teacher/course/${courseId}/lessons`
        ); // You'll need to implement this API
        setLessons(lessonsData);

        // Automatically select the first lesson if available
        if (lessonsData && lessonsData.length > 0) {
          setSelectedLesson(lessonsData[0]);
        }
      } catch (err) {
        console.error("Lỗi khi tải dữ liệu khóa học và bài học:", err);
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
    };

    if (courseId) {
      fetchCourseAndLessons();
    }
  }, [courseId]);

  if (loading) {
    return <div className="lessons-container loading">Đang tải...</div>;
  }

  if (error) {
    return <div className="lessons-container error">{error}</div>;
  }

  if (!course) {
    return (
      <div className="lessons-container no-data">
        Không tìm thấy khóa học này.
      </div>
    );
  }

  return (
    <div className="lessons-container">
      <div className="lessons-header">
        <h1>
          Bài học trong khóa học:{" "}
          <span className="course-title-highlight">{course.name}</span>
        </h1>
      </div>

      <div className="lessons-content-grid">
        {/* Left Panel: Course Info and Lesson List (1/3 width) */}
        <div className="lessons-sidebar">
          <div className="course-info-card">
            <img
              src={
                course.image
                  ? `http://localhost:8080/uploads/${course.image}`
                  : "https://via.placeholder.com/150/f0f6fb/5624d0?text=Course"
              }
              alt={course.name}
              className="course-sidebar-image"
            />
            <h3>{course.name}</h3>
            <p className="course-sidebar-description">{course.description}</p>
          </div>

          <div className="lesson-list-card">
            <h4>Danh sách bài học</h4>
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
                    onClick={() => setSelectedLesson(lesson)}
                  >
                    {lesson.title}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Right Panel: Video Player and Comments (2/3 width) */}
        <div className="lessons-main-content">
          <div className="video-player-section">
            {selectedLesson ? (
              <>
                <h2>{selectedLesson.title}</h2>
                {selectedLesson.videoUrl ? (
                  <div className="video-wrapper">
                    {/* Assuming videoUrl is relative to /videos/ endpoint */}
                    <video controls className="lesson-video">
                      <source
                        src={`http://localhost:8080${selectedLesson.videoUrl}`}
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
                />
              </div>
            )}
          </div>

          <div className="comments-section">
            <h3>Bình luận</h3>
            <div className="comment-input">
              <textarea placeholder="Viết bình luận của bạn..."></textarea>
              <button>Gửi bình luận</button>
            </div>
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
    </div>
  );
};

export default Lessons;
