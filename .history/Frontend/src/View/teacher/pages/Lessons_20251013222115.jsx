import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2";
import "./Lessons.css"; // Đảm bảo file CSS này tồn tại và được định nghĩa tốt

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
  const [videoPreview, setVideoPreview] = useState(null); // For displaying video preview (Blob URL or existing video URL)

  // Helper to get the full URL for video playback
  const getFullVideoUrl = useCallback((relativePath) => {
    // Đảm bảo relativePath không null hoặc undefined
    if (!relativePath) return null;
    // Kiểm tra nếu relativePath đã là một URL đầy đủ (ví dụ: Blob URL hoặc đã có http)
    if (relativePath.startsWith("blob:") || relativePath.startsWith("http")) {
      return relativePath;
    }
    // Giả định backend trả về đường dẫn bắt đầu bằng /uploads/videos/...
    // và cần được nối với base URL của server.
    return `http://localhost:8080${relativePath}`;
  }, []);

  const fetchCourseAndLessons = useCallback(async () => {
    try {
      setLoading(true);
      setError(null); // Reset error on new fetch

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
  }, [courseId, selectedLesson]); // Thêm selectedLesson vào dependency array nếu bạn muốn nó ảnh hưởng đến việc re-fetch khi selectedLesson thay đổi

  useEffect(() => {
    if (courseId) {
      fetchCourseAndLessons();
    }
    // Cleanup Blob URL when component unmounts or videoPreview changes
    return () => {
      if (videoPreview && videoPreview.startsWith("blob:")) {
        URL.revokeObjectURL(videoPreview);
      }
    };
  }, [courseId, fetchCourseAndLessons, videoPreview]); // Thêm videoPreview vào dependency array cho cleanup

  // Function to handle clicking on a lesson to select it
  const handleLessonSelection = (lesson) => {
    setSelectedLesson(lesson);
  };

  // --- Lesson Form Logic ---
  const resetLessonForm = useCallback(() => {
    setLessonTitle("");
    if (videoPreview && videoPreview.startsWith("blob:")) {
      URL.revokeObjectURL(videoPreview); // Clean up Blob URL if any
    }
    setLessonVideoFile(null);
    setVideoPreview(null); // Clear video preview in form
    setCurrentLesson(null);
    setIsEditingLesson(false); // Đảm bảo trạng thái chỉnh sửa được reset
  }, [videoPreview]);

  const handleAddLessonClick = () => {
    setIsEditingLesson(false);
    resetLessonForm(); // Clear form for new lesson
    setShowLessonForm(true);
  };

  const handleEditLessonClick = useCallback(
    (lesson) => {
      setIsEditingLesson(true);
      setCurrentLesson(lesson);
      setLessonTitle(lesson.title);
      setLessonVideoFile(null); // No file selected initially when editing, unless user picks one

      // Nếu có video hiện có, tạo URL preview cho nó
      const fullVideoUrl = getFullVideoUrl(lesson.videoUrl);
      setVideoPreview(fullVideoUrl);
      setShowLessonForm(true);
    },
    [getFullVideoUrl]
  );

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
    formData.append("title", lessonTitle);
    formData.append("courseId", courseId);

    if (lessonVideoFile) {
      formData.append("videoFile", lessonVideoFile);
    } else if (isEditingLesson && currentLesson && currentLesson.videoUrl) {
      // Nếu đang chỉnh sửa và KHÔNG có file mới được chọn,
      // nhưng bài học hiện tại CÓ video, chúng ta cần báo backend giữ nguyên.
      // Cách xử lý này phụ thuộc vào API backend:
      // - Nếu backend dựa vào sự tồn tại của `videoFile` để cập nhật, không cần làm gì.
      // - Nếu backend cần một trường đặc biệt để biết giữ video cũ, bạn có thể thêm:
      // formData.append("keepExistingVideo", "true");
      // Hoặc gửi lại `currentLesson.videoUrl` nếu backend chấp nhận nó trong form-data
    }

    try {
      if (isEditingLesson) {
        // Đối với `multipart/form-data` và PUT request,
        // thường bạn sẽ gửi các trường dữ liệu trực tiếp hoặc qua một phần JSON
        // riêng biệt nếu backend của bạn được cấu hình để parse cả hai.
        // Cách tiếp cận với `lessonBlob` có thể không tương thích với tất cả các backend
        // khi gửi cùng `videoFile`.
        // Thay vào đó, chúng ta có thể chỉ gửi `title` và `videoFile` (nếu có)
        // và backend sẽ xử lý logic cập nhật video.
        // Đảm bảo backend PUT endpoint `/teacher/update/lesson/{id}` có thể xử lý `multipart/form-data`.
        // Nếu backend yêu cầu JSON cho title và form-data cho file, bạn cần hai request,
        // hoặc backend của bạn phải có cơ chế đặc biệt để parse cả hai trong một request.
        // Giả định backend có thể xử lý `title` trực tiếp từ `formData` cho PUT.

        // Nếu backend yêu cầu một trường `videoUrl` để biết giữ video cũ khi không có file mới
        // và không gửi lại file, bạn có thể thêm nó vào FormData nếu cần:
        // if (!lessonVideoFile && currentLesson.videoUrl) {
        //   formData.append("videoUrl", currentLesson.videoUrl);
        // }

        await apiFetch(`/teacher/update/lesson/${currentLesson.id}`, {
          method: "PUT",
          body: formData, // Backend sẽ parse title và videoFile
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
      resetLessonForm(); // Sử dụng resetLessonForm được bọc trong useCallback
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

    // Luôn dọn dẹp Blob URL cũ trước khi tạo cái mới hoặc xóa
    if (videoPreview && videoPreview.startsWith("blob:")) {
      URL.revokeObjectURL(videoPreview);
    }

    if (file) {
      setLessonVideoFile(file);
      setVideoPreview(URL.createObjectURL(file)); // Create a new Blob URL for preview
    } else {
      setLessonVideoFile(null);
      // If file input is cleared, revert to the lesson's original video URL if editing, otherwise clear preview
      if (isEditingLesson && currentLesson && currentLesson.videoUrl) {
        setVideoPreview(getFullVideoUrl(currentLesson.videoUrl));
      } else {
        setVideoPreview(null);
      }
    }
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
            {/* Removed course image - có thể thêm lại nếu cần */}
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
                      title={lesson.title} // Thêm tooltip
                    >
                      {lesson.title}
                    </span>
                    <div className="lesson-actions">
                      <button
                        className="edit-lesson-btn"
                        onClick={() => handleEditLessonClick(lesson)}
                        title="Chỉnh sửa bài học"
                      >
                        Sửa
                      </button>
                      <button
                        className="delete-lesson-btn"
                        onClick={() => handleDeleteLesson(lesson.id)}
                        title="Xóa bài học"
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
                    {/* THAY ĐỔI QUAN TRỌNG: Thêm 'key' vào thẻ video */}
                    {/* Điều này buộc React phải unmount và mount lại thẻ video khi selectedLesson.id thay đổi, */}
                    {/* đảm bảo trình duyệt tải video mới. */}
                    <video
                      controls
                      className="lesson-video"
                      key={selectedLesson.id}
                      autoPlay // Tự động phát khi chọn bài học mới (tùy chọn)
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
        <div
          className="lesson-form-modal-overlay"
          onClick={() => {
            setShowLessonForm(false);
            resetLessonForm();
          }}
        >
          <div
            className="lesson-form-modal-content"
            onClick={(e) => e.stopPropagation()} // Prevent clicks inside modal from closing it
          >
            <button
              className="modal-close-btn"
              onClick={() => {
                setShowLessonForm(false);
                resetLessonForm();
              }}
              title="Đóng"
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
                  aria-label="Tiêu đề bài học"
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
                  aria-label="Chọn file video bài học"
                />
                {videoPreview && (
                  <div className="video-preview-wrapper">
                    <video
                      controls
                      src={videoPreview}
                      className="video-preview-player"
                      title="Xem trước video"
                    >
                      Trình duyệt của bạn không hỗ trợ thẻ video.
                    </video>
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
