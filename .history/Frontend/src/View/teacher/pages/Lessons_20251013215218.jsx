import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2";
import "./Lessons.css";

const Lessons = () => {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State for Add/Edit Lesson Form
  const [showLessonForm, setShowLessonForm] = useState(false);
  const [isEditingLesson, setIsEditingLesson] = useState(false);
  const [currentLesson, setCurrentLesson] = useState(null); // The lesson object being edited
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonVideoFile, setLessonVideoFile] = useState(null);
  const [lessonVideoUrl, setLessonVideoUrl] = useState(""); // For existing video URL from DB
  const [videoPreview, setVideoPreview] = useState(null); // For displaying video preview (Blob URL for new file, or existing video URL)

  // Use useCallback for fetch function to avoid re-creation on every render
  const fetchCourseAndLessons = useCallback(async () => {
    try {
      setLoading(true);
      // Fetch course details
      const courseData = await apiFetch(`/teacher/course/${courseId}`);
      setCourse(courseData);

      // Fetch lessons for this course
      const lessonsData = await apiFetch(`/teacher/course/${courseId}/lessons`);
      setLessons(lessonsData);

      // Logic to select a lesson:
      // 1. If a lesson was already selected, try to find its updated version and re-select it.
      // 2. If the previously selected lesson was deleted or not found, select the first available.
      // 3. If no lessons, clear selection.

      let newSelectedLesson = null;
      if (selectedLesson && lessonsData.length > 0) {
        newSelectedLesson = lessonsData.find((l) => l.id === selectedLesson.id);
      }
      if (!newSelectedLesson && lessonsData.length > 0) {
        newSelectedLesson = lessonsData[0];
      }

      setSelectedLesson(newSelectedLesson);
      if (newSelectedLesson && newSelectedLesson.videoUrl) {
        setVideoPreview(`http://localhost:8080${newSelectedLesson.videoUrl}`);
      } else {
        setVideoPreview(null);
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
  }, [courseId, selectedLesson]); // Dependencies for useCallback

  useEffect(() => {
    if (courseId) {
      fetchCourseAndLessons();
    }
  }, [courseId, fetchCourseAndLessons]); // Depend on courseId and the memoized fetchCourseAndLessons

  // Function to handle clicking on a lesson to select it
  const handleLessonSelection = (lesson) => {
    setSelectedLesson(lesson);
    if (lesson.videoUrl) {
      setVideoPreview(`http://localhost:8080${lesson.videoUrl}`);
    } else {
      setVideoPreview(null);
    }
  };

  // --- Lesson Form Logic ---
  const resetLessonForm = () => {
    setLessonTitle("");
    if (lessonVideoFile && videoPreview) {
      URL.revokeObjectURL(videoPreview); // Clean up Blob URL if any
    }
    setLessonVideoFile(null);
    setLessonVideoUrl(""); // Clear existing video URL
    setVideoPreview(null); // Clear preview
    setCurrentLesson(null);
  };

  const handleAddLessonClick = () => {
    setIsEditingLesson(false);
    resetLessonForm();
    setShowLessonForm(true);
  };

  const handleEditLessonClick = (lesson) => {
    setIsEditingLesson(true);
    setCurrentLesson(lesson);
    setLessonTitle(lesson.title);
    setLessonVideoFile(null); // Clear selected file when opening for edit
    const fullVideoUrl = lesson.videoUrl
      ? `http://localhost:8080${lesson.videoUrl}`
      : null;
    setLessonVideoUrl(fullVideoUrl); // Store original URL
    setVideoPreview(fullVideoUrl); // Show existing video preview
    setShowLessonForm(true);
  };

  const handleDeleteLesson = async (lessonId) => {
    Swal.fire({
      title: "Bạn có chắc không?",
      text: "Bạn sẽ không thể hoàn tác thao tác này!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Vâng, xóa nó!",
      cancelButtonText: "Hủy",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await apiFetch(`/teacher/delete/lesson/${lessonId}`, {
            method: "DELETE",
          });
          Swal.fire({
            title: "Đã xóa!",
            text: "Bài học của bạn đã được xóa thành công.",
            icon: "success",
            confirmButtonColor: "#5624d0",
          });
          fetchCourseAndLessons(); // Re-fetch lessons after deletion
        } catch (error) {
          console.error("Lỗi khi xóa bài học:", error);
          Swal.fire({
            title: "Lỗi!",
            text: error.message || "Không thể xóa bài học. Vui lòng thử lại.",
            icon: "error",
            confirmButtonColor: "#e63757",
          });
        }
      }
    });
  };

  const handleSubmitLesson = async (e) => {
    e.preventDefault();

    if (!lessonTitle.trim()) {
      Swal.fire({
        title: "Lỗi nhập liệu!",
        text: "Tiêu đề bài học không được để trống.",
        icon: "warning",
        confirmButtonText: "Sửa lại",
        confirmButtonColor: "#e63757",
      });
      return;
    }

    const formData = new FormData();

    try {
      if (isEditingLesson) {
        const lessonDataForUpdate = {
          id: currentLesson.id,
          title: lessonTitle,
          // If a new video file is selected, the backend will handle replacing it.
          // If no new video file is selected, keep the existing videoUrl from `currentLesson`.
          // If we want to *remove* an existing video without uploading a new one,
          // the backend would need explicit handling (e.g., a flag or an empty videoFile field meaning 'clear').
          // For now, if lessonVideoFile is null, videoUrl remains as currentLesson.videoUrl
          videoUrl: currentLesson.videoUrl, // Pass current videoUrl, backend handles if new file provided
          course: { id: courseId },
        };
        const lessonBlob = new Blob([JSON.stringify(lessonDataForUpdate)], {
          type: "application/json",
        });
        formData.append("lesson", lessonBlob, "lesson.json");

        if (lessonVideoFile) {
          formData.append("videoFile", lessonVideoFile);
        }

        await apiFetch(`/teacher/update/lesson/${currentLesson.id}`, {
          method: "PUT",
          body: formData,
        });
        Swal.fire({
          title: "Cập nhật thành công!",
          text: "Bài học của bạn đã được cập nhật.",
          icon: "success",
          confirmButtonText: "OK",
          confirmButtonColor: "#5624d0",
          timer: 2500,
          timerProgressBar: true,
        });
      } else {
        formData.append("title", lessonTitle);
        formData.append("courseId", courseId);
        if (lessonVideoFile) {
          formData.append("videoFile", lessonVideoFile);
        }

        await apiFetch("/add/lesson", {
          method: "POST",
          body: formData,
        });
        Swal.fire({
          title: "Thêm thành công!",
          text: "Bài học mới đã được tạo.",
          icon: "success",
          confirmButtonText: "Tuyệt vời!",
          confirmButtonColor: "#5624d0",
          timer: 2500,
          timerProgressBar: true,
        });
      }
      setShowLessonForm(false);
      resetLessonForm();
      fetchCourseAndLessons(); // Re-fetch all lessons and re-select if needed
    } catch (error) {
      console.error("Lỗi khi gửi bài học:", error);
      Swal.fire({
        title: "Lỗi!",
        text: error.message || "Không thể lưu bài học. Vui lòng thử lại.",
        icon: "error",
        confirmButtonText: "Đã hiểu",
        confirmButtonColor: "#e63757",
      });
    }
  };

  const handleVideoFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Clean up previous Blob URL if exists
      if (videoPreview && lessonVideoFile) {
        // Check if videoPreview is a Blob URL (associated with a new file)
        URL.revokeObjectURL(videoPreview);
      }
      setLessonVideoFile(file);
      setVideoPreview(URL.createObjectURL(file)); // Create a new Blob URL for preview
    } else {
      setLessonVideoFile(null);
      // If file input is cleared, revert to the existing video URL if it exists, otherwise clear preview
      setVideoPreview(lessonVideoUrl || null);
    }
  };

  // Cleanup Blob URL on component unmount or when new video is selected
  useEffect(() => {
    return () => {
      // Only revoke if videoPreview is a Blob URL (starts with blob:)
      if (videoPreview && videoPreview.startsWith("blob:")) {
        URL.revokeObjectURL(videoPreview);
      }
    };
  }, [videoPreview]);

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
            {/* Removed course image - only name and description will be here */}
            <h3>{course.name}</h3>
            <p className="course-sidebar-description">{course.description}</p>
          </div>

          <div className="lesson-list-card">
            <div className="lesson-list-card-header">
              <h4>Danh sách bài học</h4>
              <button className="add-lesson-btn" onClick={handleAddLessonClick}>
                Thêm bài học
              </button>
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
                  >
                    <span
                      onClick={() => handleLessonSelection(lesson)}
                      className="lesson-title-clickable"
                    >
                      {lesson.title}
                    </span>
                    <div className="lesson-actions">
                      <button
                        className="edit-lesson-btn"
                        onClick={() => handleEditLessonClick(lesson)}
                      >
                        Sửa
                      </button>
                      <button
                        className="delete-lesson-btn"
                        onClick={() => handleDeleteLesson(lesson.id)}
                      >
                        Xóa
                      </button>
                    </div>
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

      {/* Lesson Add/Edit Form Modal */}
      {showLessonForm && (
        <div className="lesson-form-modal-overlay">
          <div
            className="lesson-form-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close-btn"
              onClick={() => {
                setShowLessonForm(false);
                resetLessonForm();
              }}
            >
              &times;
            </button>
            <h2>
              {isEditingLesson ? "Chỉnh sửa Bài học" : "Thêm Bài học mới"}
            </h2>
            <form onSubmit={handleSubmitLesson}>
              <div className="form-group">
                <label htmlFor="lessonTitle">Tiêu đề Bài học:</label>
                <input
                  type="text"
                  id="lessonTitle"
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="lessonVideoFile">
                  Video Bài học (chỉ chấp nhận MP4):
                </label>
                <input
                  type="file"
                  id="lessonVideoFile"
                  accept="video/mp4" // Restrict to MP4
                  onChange={handleVideoFileChange}
                />
                {videoPreview && (
                  <div className="video-preview-wrapper">
                    <video
                      controls
                      src={videoPreview}
                      className="video-preview-player"
                    ></video>
                    <p className="video-preview-text">
                      {lessonVideoFile
                        ? "Video mới (đang xem trước)"
                        : "Video hiện tại"}
                    </p>
                  </div>
                )}
              </div>
              <div className="form-actions">
                <button type="submit">
                  {isEditingLesson ? "Cập nhật Bài học" : "Tạo Bài học"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowLessonForm(false);
                    resetLessonForm();
                  }}
                >
                  Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Lessons;
