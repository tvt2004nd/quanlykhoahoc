import React, {
  useEffect,
  useState,
  useCallback,
  useRef,
  useMemo,
} from "react";
import { useParams } from "react-router-dom";
import { apiFetch } from "../../../utils/api.js"; // Assuming apiFetch handles authentication
import Swal from "sweetalert2";
import "./Lessons.css";

// Assuming a default avatar image if user has none
const DEFAULT_AVATAR = "https://via.placeholder.com/40x40/cccccc/ffffff?text=U";

const StarRating = ({
  rating,
  totalStars = 5,
  onRatingChange,
  editable = false,
}) => {
  const fullStars = Math.floor(rating);
  const halfStar = rating % 1 !== 0;

  const handleClick = (index) => {
    if (editable && onRatingChange) {
      onRatingChange(index + 1);
    }
  };

  return (
    <div className="course-lessons-rating-display">
      {[...Array(totalStars)].map((_, i) => {
        const starNumber = i + 1;
        let className = "far fa-star"; // Default to empty star

        if (starNumber <= fullStars) {
          className = "fa-solid fa-star"; // Full star
        } else if (halfStar && starNumber === fullStars + 1) {
          className = "fa-solid fa-star-half-alt"; // Half star
        }

        return (
          <i
            key={`star-${i}`}
            className={`${className} ${editable ? "editable-star" : ""} ${
              editable && rating >= starNumber
                ? "active" // For editable, show active if current rating covers this star
                : ""
            }`}
            onClick={() => handleClick(i)}
          ></i>
        );
      })}
    </div>
  );
};

const Lessons = () => {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [comments, setComments] = useState([]); // State for comments
  const [newCommentContent, setNewCommentContent] = useState("");
  const [newCommentRating, setNewCommentRating] = useState(0); // For new course comment
  const [replyContent, setReplyContent] = useState({}); // Stores reply text for each comment ID
  const [showReplyInput, setShowReplyInput] = useState({}); // Toggles reply input visibility

  // State for "Load More" functionality
  const [visibleCommentsCount, setVisibleCommentsCount] = useState(5); // Initial comments to show
  const [visibleRepliesCount, setVisibleRepliesCount] = useState({}); // Keyed by parent comment ID

  // State for Add/Edit Lesson Form
  const [showLessonForm, setShowLessonForm] = useState(false);
  const [isEditingLesson, setIsEditingLesson] = useState(false);
  const [currentLesson, setCurrentLesson] = useState(null); // The lesson object being edited
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonVideoFile, setLessonVideoFile] = useState(null);
  const [videoPreview, setVideoPreview] = useState(null); // For displaying video preview (Blob URL or existing video URL)

  // Ref để theo dõi Blob URL đã tạo để dọn dẹp
  const blobUrlRef = useRef(null);

  // ==============================
  // Assignment states
  // ==============================
  const [lessonAssignments, setLessonAssignments] = useState({}); // { lessonId: [assignments] }
  const [assignmentLoading, setAssignmentLoading] = useState({});
  const [showAssignmentForm, setShowAssignmentForm] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState(null); // assignment object hoặc null
  const [assignmentFile, setAssignmentFile] = useState(null);
  const [assignmentLessonId, setAssignmentLessonId] = useState(null);

  // Helper to get the full URL for video playback
  const getFullVideoUrl = useCallback((relativePath) => {
    if (!relativePath) return null;
    if (relativePath.startsWith("blob:") || relativePath.startsWith("http")) {
      return relativePath;
    }
    return `http://localhost:8080${relativePath}`;
  }, []);

  const getFullAvatarUrl = useCallback((relativePath) => {
    if (!relativePath) return DEFAULT_AVATAR;
    if (relativePath.startsWith("http")) {
      return relativePath;
    }
    return `http://localhost:8080/uploads/avatars/${relativePath}`;
  }, []);

  // Hàm fetch dữ liệu KHÔNG phụ thuộc vào selectedLesson
  const fetchCourseData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const courseData = await apiFetch(`/teacher/course/${courseId}`);
      setCourse(courseData);

      const lessonsData = await apiFetch(`/teacher/course/${courseId}/lessons`);
      setLessons(lessonsData);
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
  }, [courseId]);

  // ==============================
  // Assignment logic
  // ==============================

  // Fetch assignments by lessonId
  const fetchAssignmentsForLesson = useCallback(async (lessonId) => {
    setAssignmentLoading((prev) => ({ ...prev, [lessonId]: true }));
    try {
      const assignments = await apiFetch(
        `/teacher/lesson-assignments/lesson/${lessonId}`
      );
      setLessonAssignments((prev) => ({ ...prev, [lessonId]: assignments }));
    } catch (err) {
      Swal.fire("Lỗi!", err.message || "Không thể tải bài tập.", "error");
    } finally {
      setAssignmentLoading((prev) => ({ ...prev, [lessonId]: false }));
    }
  }, []);

  // Khi selectedLesson thay đổi, load assignments cho bài học đó (nếu chưa có)
  useEffect(() => {
    if (selectedLesson && !lessonAssignments[selectedLesson.id]) {
      fetchAssignmentsForLesson(selectedLesson.id);
    }
  }, [selectedLesson, lessonAssignments, fetchAssignmentsForLesson]);

  // Thêm/sửa bài tập
  const handleShowAssignmentForm = (lessonId, assignment) => {
    setAssignmentLessonId(lessonId);
    setEditingAssignment(assignment || null);
    setAssignmentFile(null);
    setShowAssignmentForm(true);
  };

  const handleAssignmentFileChange = (e) => {
    setAssignmentFile(e.target.files[0]);
  };

  const handleSubmitAssignment = async (e) => {
    e.preventDefault();
    if (!assignmentFile && !editingAssignment) {
      Swal.fire("Lỗi!", "Vui lòng chọn file bài tập.", "error");
      return;
    }
    try {
      const formData = new FormData();
      if (editingAssignment) {
        formData.append("file", assignmentFile);
        await apiFetch(`/teacher/lesson-assignments/${editingAssignment.id}`, {
          method: "PUT",
          body: formData,
        });
        Swal.fire("Thành công!", "Cập nhật bài tập thành công.", "success");
      } else {
        formData.append("lessonId", assignmentLessonId);
        formData.append("file", assignmentFile);
        await apiFetch("/teacher/lesson-assignments/upload", {
          method: "POST",
          body: formData,
        });
        Swal.fire("Thành công!", "Thêm bài tập thành công.", "success");
      }
      setShowAssignmentForm(false);
      setAssignmentFile(null);
      setEditingAssignment(null);
      fetchAssignmentsForLesson(assignmentLessonId);
    } catch (err) {
      Swal.fire("Lỗi!", err.message || "Không thể lưu bài tập.", "error");
    }
  };

  const handleDeleteAssignment = async (lessonId, assignmentId) => {
    Swal.fire({
      title: "Bạn có chắc muốn xóa bài tập này?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Xóa",
      cancelButtonText: "Hủy",
      confirmButtonColor: "#e63757",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await apiFetch(`/teacher/lesson-assignments/${assignmentId}`, {
            method: "DELETE",
          });
          Swal.fire("Đã xóa!", "Đã xóa bài tập.", "success");
          fetchAssignmentsForLesson(lessonId);
        } catch (err) {
          Swal.fire("Lỗi!", err.message || "Không thể xóa bài tập.", "error");
        }
      }
    });
  };

  // Fetch comments and structure them for display
  const fetchComments = useCallback(async () => {
    try {
      const fetchedComments = await apiFetch(
        `/general/comment/course/${courseId}`
      );

      // Create a map to easily access comments by their ID
      const commentMap = new Map();
      fetchedComments.forEach((comment) => {
        commentMap.set(comment.id, { ...comment, replies: [] }); // Initialize replies array
      });

      const topLevelComments = [];
      commentMap.forEach((comment) => {
        if (comment.parentComment) {
          // If it's a reply, add it to its parent's replies list
          const parent = commentMap.get(comment.parentComment.id);
          if (parent) {
            parent.replies.push(comment);
          }
        } else {
          // It's a top-level comment
          topLevelComments.push(comment);
        }
      });

      // Sort replies within each top-level comment by date
      topLevelComments.forEach((comment) => {
        comment.replies.sort((a, b) => new Date(a.date) - new Date(b.date));
      });

      // Sort top-level comments by date (newest first)
      setComments(
        topLevelComments.sort((a, b) => new Date(b.date) - new Date(a.date))
      );
    } catch (err) {
      console.error("Lỗi khi tải bình luận:", err);
      Swal.fire({
        title: "Lỗi!",
        text: err.message || "Không thể tải bình luận.",
        icon: "error",
        confirmButtonColor: "#e63757",
      });
    }
  }, [courseId]);

  useEffect(() => {
    if (courseId) {
      fetchCourseData();
      fetchComments(); // Fetch comments when component mounts or courseId changes
    }
    return () => {
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }
    };
  }, [courseId, fetchCourseData, fetchComments]);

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

  // Calculate average rating and count using useMemo for performance
  const { averageRating, ratingCount } = useMemo(() => {
    let totalRating = 0;
    let count = 0;
    comments.forEach((comment) => {
      // Only count ratings from top-level comments
      if (comment.rating && comment.rating > 0 && !comment.parentComment) {
        totalRating += comment.rating;
        count++;
      }
    });
    const avg = count > 0 ? totalRating / count : 0;
    return { averageRating: avg, ratingCount: count };
  }, [comments]);

  // Function to handle clicking on a lesson to select it
  const handleLessonSelection = (lesson) => {
    setSelectedLesson(lesson);
  };

  // --- Lesson Form Logic ---
  const resetLessonForm = useCallback(() => {
    setLessonTitle("");
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
    }
    setLessonVideoFile(null);
    setVideoPreview(null); // Clear video preview in form
    setCurrentLesson(null);
    setIsEditingLesson(false); // Đảm bảo trạng thái chỉnh sửa được reset
  }, []);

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
          fetchCourseData(); // Re-fetch lessons after deletion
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
    }

    try {
      if (isEditingLesson) {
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
      fetchCourseData();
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

    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
    }

    if (file) {
      const newBlobUrl = URL.createObjectURL(file);
      setLessonVideoFile(file);
      setVideoPreview(newBlobUrl);
      blobUrlRef.current = newBlobUrl;
    } else {
      setLessonVideoFile(null);
      if (isEditingLesson && currentLesson?.videoUrl) {
        setVideoPreview(getFullVideoUrl(currentLesson.videoUrl));
      } else {
        setVideoPreview(null);
      }
    }
  };

  // --- Comment Logic ---

  const handlePostComment = async () => {
    if (!newCommentContent.trim()) {
      Swal.fire("Lỗi!", "Bình luận không được để trống.", "error");
      return;
    }

    try {
      await apiFetch(`/general/create/comment/course/${courseId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: newCommentContent,
          rating: newCommentRating,
        }),
      });
      Swal.fire("Thành công!", "Bình luận của bạn đã được đăng.", "success");
      setNewCommentContent("");
      setNewCommentRating(0);
      fetchComments(); // Re-fetch comments to show the new one
    } catch (error) {
      console.error("Error posting comment:", error);
      Swal.fire(
        "Lỗi!",
        error.message || "Không thể đăng bình luận. Vui lòng thử lại.",
        "error"
      );
    }
  };

  const handleReplyToComment = async (commentId) => {
    const replyText = replyContent[commentId];
    if (!replyText || !replyText.trim()) {
      Swal.fire("Lỗi!", "Nội dung trả lời không được để trống.", "error");
      return;
    }

    try {
      await apiFetch(`/general/reply/comment/${commentId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content: replyText }),
      });
      Swal.fire("Thành công!", "Trả lời của bạn đã được đăng.", "success");
      setReplyContent((prev) => ({ ...prev, [commentId]: "" }));
      setShowReplyInput((prev) => ({ ...prev, [commentId]: false }));
      fetchComments();
    } catch (error) {
      console.error("Error replying to comment:", error);
      Swal.fire(
        "Lỗi!",
        error.message || "Không thể trả lời bình luận. Vui lòng thử lại.",
        "error"
      );
    }
  };

  const handleDeleteComment = async (commentId) => {
    Swal.fire({
      title: "Bạn có chắc không?",
      text: "Bạn sẽ không thể hoàn tác thao tác này, bao gồm cả các bình luận trả lời!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Vâng, xóa nó!",
      cancelButtonText: "Hủy",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await apiFetch(`/general/delete/comment/${commentId}`, {
            method: "DELETE",
          });
          Swal.fire("Đã xóa!", "Bình luận đã được xóa thành công.", "success");
          fetchComments();
        } catch (error) {
          console.error("Lỗi khi xóa bình luận:", error);
          Swal.fire(
            "Lỗi!",
            error.message || "Không thể xóa bình luận. Vui lòng thử lại.",
            "error"
          );
        }
      }
    });
  };

  const handleLoadMoreComments = () => {
    setVisibleCommentsCount((prev) => prev + 5);
  };

  const handleLoadMoreReplies = (commentId) => {
    setVisibleRepliesCount((prev) => ({
      ...prev,
      [commentId]: (prev[commentId] || 0) + 3,
    }));
  };

  if (loading) {
    return (
      <div className="course-lessons-container loading-state">
        <div className="spinner"></div>
        <p>Đang tải dữ liệu khóa học và bài học...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="course-lessons-container error-state">Lỗi: {error}</div>
    );
  }

  if (!course) {
    return (
      <div className="course-lessons-container no-data-state">
        Không tìm thấy khóa học này. Vui lòng kiểm tra lại đường dẫn.
      </div>
    );
  }

  return (
    <div className="course-lessons-container">
      {/* Font Awesome CDN for star icons (if not already in public/index.html) */}
      <link
        rel="stylesheet"
        href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css"
        integrity="sha512-Fo3rlrZj/k7ujTnHg4CGR2D7kSs0pReWSYQtxKx+TqG1l0p+M2yTf+1c7y3B0R2g6D5u/C6P8wz7C/8vD5/A=="
        crossOrigin="anonymous"
        referrerPolicy="no-referrer"
      />
      <div className="course-lessons-header">
        <h1>
          Bài học trong khóa học:{" "}
          <span className="course-title-highlight">{course.name}</span>
        </h1>
      </div>

      <div className="course-lessons-content-grid">
        {/* Left Panel: Course Info and Lesson List (1/3 width) */}
        <div className="course-lessons-sidebar">
          <div className="course-lessons-info-card">
            <h3>{course.name}</h3>
            <p className="course-lessons-sidebar-description">
              {course.description}
            </p>
          </div>

          <div className="course-lessons-list-card">
            <div className="course-lessons-list-card-header">
              <h4>Danh sách bài học</h4>
              <button
                className="course-lessons-add-lesson-btn"
                onClick={handleAddLessonClick}
              >
                Thêm bài học
              </button>
            </div>

            {lessons.length === 0 ? (
              <p className="course-lessons-no-lessons-message">
                Chưa có bài học nào trong khóa học này.
              </p>
            ) : (
              <ul className="course-lessons-lesson-items">
                {lessons.map((lesson) => (
                  <li
                    key={lesson.id}
                    className={`course-lessons-lesson-item ${
                      selectedLesson && selectedLesson.id === lesson.id
                        ? "active"
                        : ""
                    }`}
                  >
                    <span
                      onClick={() => handleLessonSelection(lesson)}
                      className="course-lessons-lesson-title-clickable"
                      title={lesson.title}
                    >
                      {lesson.title}
                    </span>
                    <div className="course-lessons-lesson-actions">
                      <button
                        className="course-lessons-edit-lesson-btn"
                        onClick={() => handleEditLessonClick(lesson)}
                        title="Chỉnh sửa bài học"
                      >
                        Sửa
                      </button>
                      <button
                        className="course-lessons-delete-lesson-btn"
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
        <div className="course-lessons-main-content">
          <div className="course-lessons-video-player-section">
            {selectedLesson ? (
              <>
                <h2>{selectedLesson.title}</h2>
                {selectedLesson.videoUrl ? (
                  <div className="course-lessons-video-wrapper">
                    <video
                      controls
                      className="course-lessons-lesson-video"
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
                  <div className="course-lessons-no-video-message">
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
              <div className="course-lessons-no-lesson-selected">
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

          {/* ======================
              Assignment Section
              ====================== */}
          {selectedLesson && (
            <div className="course-lessons-assignments-section">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <h3>
                  Bài tập cho bài học:{" "}
                  <span style={{ color: "#5624d0" }}>
                    {selectedLesson.title}
                  </span>
                </h3>
                <button
                  className="course-lessons-add-assignment-btn"
                  onClick={() =>
                    handleShowAssignmentForm(selectedLesson.id, null)
                  }
                >
                  Thêm bài tập
                </button>
              </div>

              {assignmentLoading[selectedLesson.id] ? (
                <div>Đang tải bài tập...</div>
              ) : lessonAssignments[selectedLesson.id] &&
                lessonAssignments[selectedLesson.id].length > 0 ? (
                <ul className="course-lessons-assignment-list">
                  {lessonAssignments[selectedLesson.id].map((assignment) => (
                    <li
                      key={assignment.id}
                      className="course-lessons-assignment-item"
                    >
                      <a
                        href={`http://localhost:8080${assignment.fileUrl}`}
                        download={assignment.fileName}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ fontWeight: "bold" }}
                      >
                        {assignment.fileName}
                      </a>
                      <span style={{ marginLeft: 16, color: "#888" }}>
                        (Ngày upload:{" "}
                        {assignment.uploadDate &&
                          new Date(assignment.uploadDate).toLocaleString()}
                        )
                      </span>
                      <div className="course-lessons-assignment-actions">
                        <button
                          onClick={() =>
                            handleShowAssignmentForm(
                              selectedLesson.id,
                              assignment
                            )
                          }
                          title="Sửa bài tập"
                        >
                          Sửa
                        </button>
                        <button
                          onClick={() =>
                            handleDeleteAssignment(
                              selectedLesson.id,
                              assignment.id
                            )
                          }
                          title="Xóa bài tập"
                        >
                          Xóa
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div>Chưa có bài tập nào cho bài học này.</div>
              )}
            </div>
          )}

          {/* ===== Assignment Modal ===== */}
          {showAssignmentForm && (
            <div
              className="course-lessons-lesson-form-modal-overlay"
              onClick={() => setShowAssignmentForm(false)}
            >
              <div
                className="course-lessons-lesson-form-modal-content"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  className="course-lessons-modal-close-btn"
                  onClick={() => setShowAssignmentForm(false)}
                  title="Đóng"
                >
                  &times;
                </button>
                <h2>
                  {editingAssignment ? "Chỉnh sửa bài tập" : "Thêm bài tập mới"}
                </h2>
                <form onSubmit={handleSubmitAssignment}>
                  <div className="course-lessons-form-group">
                    <label>
                      File bài tập: (chỉ nhận file, ví dụ pdf, docx, zip,...)
                    </label>
                    <input
                      type="file"
                      onChange={handleAssignmentFileChange}
                      required={!editingAssignment}
                    />
                    {editingAssignment && (
                      <div style={{ marginTop: 8 }}>
                        <span>
                          File hiện tại:&nbsp;
                          <a
                            href={`http://localhost:8080${editingAssignment.fileUrl}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {editingAssignment.fileName}
                          </a>
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="course-lessons-form-actions">
                    <button type="submit">
                      {editingAssignment ? "Cập nhật bài tập" : "Tạo bài tập"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAssignmentForm(false)}
                    >
                      Hủy
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <div className="course-lessons-comments-section">
            <h3>Bình luận</h3>

            {/* Average Rating Display */}
            {ratingCount > 0 && (
              <div className="course-lessons-average-rating">
                Đánh giá trung bình: <span>{averageRating.toFixed(1)}</span>
                <div className="stars">
                  <StarRating rating={averageRating} />
                </div>
                <span className="course-lessons-rating-count">
                  ({ratingCount} đánh giá)
                </span>
              </div>
            )}

            <div className="course-lessons-comment-input">
              <textarea
                placeholder="Viết bình luận của bạn..."
                value={newCommentContent}
                onChange={(e) => setNewCommentContent(e.target.value)}
                aria-label="Viết bình luận của bạn"
              ></textarea>
              <div className="course-lessons-comment-rating-input">
                <label>Đánh giá khóa học:</label>
                <StarRating
                  rating={newCommentRating}
                  editable={true}
                  onRatingChange={setNewCommentRating}
                />
              </div>
              <button onClick={handlePostComment}>Gửi bình luận</button>
            </div>

            <div className="course-lessons-comment-list">
              {comments.length === 0 ? (
                <p className="course-lessons-no-lessons-message">
                  Chưa có bình luận nào. Hãy là người đầu tiên!
                </p>
              ) : (
                comments.slice(0, visibleCommentsCount).map((comment) => (
                  <div
                    key={comment.id}
                    className="course-lessons-comment-group"
                  >
                    <div className="course-lessons-comment-item main-comment">
                      <div className="course-lessons-comment-header">
                        <img
                          src={getFullAvatarUrl(comment.user?.avatar)}
                          alt={comment.user?.name || "Người dùng"}
                          className="course-lessons-comment-avatar"
                        />
                        <div className="course-lessons-comment-meta">
                          <strong>{comment.user?.name || "Ẩn danh"}</strong>
                          <span className="course-lessons-comment-date">
                            {new Date(comment.date).toLocaleDateString()}
                          </span>
                          {comment.rating > 0 && (
                            <StarRating rating={comment.rating} />
                          )}
                        </div>
                      </div>
                      <p className="course-lessons-comment-content">
                        {comment.content}
                      </p>
                      <div className="course-lessons-comment-actions">
                        <button
                          onClick={() =>
                            setShowReplyInput((prev) => ({
                              ...prev,
                              [comment.id]: !prev[comment.id],
                            }))
                          }
                        >
                          {showReplyInput[comment.id]
                            ? "Hủy trả lời"
                            : "Trả lời"}
                        </button>
                        <button
                          className="delete-btn"
                          onClick={() => handleDeleteComment(comment.id)}
                        >
                          Xóa
                        </button>
                      </div>
                      {showReplyInput[comment.id] && (
                        <div className="course-lessons-reply-form">
                          <textarea
                            placeholder="Viết câu trả lời của bạn..."
                            value={replyContent[comment.id] || ""}
                            onChange={(e) =>
                              setReplyContent((prev) => ({
                                ...prev,
                                [comment.id]: e.target.value,
                              }))
                            }
                          ></textarea>
                          <button
                            onClick={() => handleReplyToComment(comment.id)}
                          >
                            Gửi trả lời
                          </button>
                        </div>
                      )}
                    </div>
                    {/* Render replies */}
                    {comment.replies && comment.replies.length > 0 && (
                      <div className="course-lessons-replies-container">
                        {comment.replies
                          .slice(0, visibleRepliesCount[comment.id] || 3)
                          .map((reply) => (
                            <div
                              key={reply.id}
                              className="course-lessons-comment-item reply"
                            >
                              <div className="course-lessons-comment-header">
                                <img
                                  src={getFullAvatarUrl(reply.user?.avatar)}
                                  alt={reply.user?.name || "Người dùng"}
                                  className="course-lessons-comment-avatar"
                                />
                                <div className="course-lessons-comment-meta">
                                  <strong>
                                    {reply.user?.name || "Ẩn danh"}
                                  </strong>
                                  <span className="course-lessons-comment-date">
                                    {new Date(reply.date).toLocaleDateString()}
                                  </span>
                                </div>
                              </div>
                              <p className="course-lessons-comment-content">
                                {reply.content}
                              </p>
                              <div className="course-lessons-comment-actions">
                                <button
                                  className="delete-btn"
                                  onClick={() => handleDeleteComment(reply.id)}
                                >
                                  Xóa
                                </button>
                              </div>
                            </div>
                          ))}
                        {comment.replies.length >
                          (visibleRepliesCount[comment.id] || 3) && (
                          <button
                            className="course-lessons-load-more-btn"
                            onClick={() => handleLoadMoreReplies(comment.id)}
                          >
                            Hiển thị thêm{" "}
                            {Math.min(
                              3,
                              comment.replies.length -
                                (visibleRepliesCount[comment.id] || 3)
                            )}{" "}
                            trả lời
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}
              {comments.length > visibleCommentsCount && (
                <button
                  className="course-lessons-load-more-btn comments-load-more"
                  onClick={handleLoadMoreComments}
                >
                  Hiển thị thêm{" "}
                  {Math.min(5, comments.length - visibleCommentsCount)} bình
                  luận
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Lesson Add/Edit Form Modal */}
      {showLessonForm && (
        <div
          className="course-lessons-lesson-form-modal-overlay"
          onClick={() => {
            setShowLessonForm(false);
            resetLessonForm();
          }}
        >
          <div
            className="course-lessons-lesson-form-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="course-lessons-modal-close-btn"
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
              <div className="course-lessons-form-group">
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
              <div className="course-lessons-form-group">
                <label htmlFor="lessonVideoFile">
                  Video Bài học (chỉ chấp nhận MP4):
                </label>
                <input
                  type="file"
                  id="lessonVideoFile"
                  accept="video/mp4"
                  onChange={handleVideoFileChange}
                  aria-label="Chọn file video bài học"
                />
                {videoPreview && (
                  <div className="course-lessons-video-preview-wrapper">
                    <video
                      controls
                      src={videoPreview}
                      className="course-lessons-video-preview-player"
                      title="Xem trước video"
                    >
                      Trình duyệt của bạn không hỗ trợ thẻ video.
                    </video>
                    <p className="course-lessons-video-preview-text">
                      {lessonVideoFile
                        ? "Video mới (đang xem trước)"
                        : "Video hiện tại"}
                    </p>
                  </div>
                )}
              </div>
              <div className="course-lessons-form-actions">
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
