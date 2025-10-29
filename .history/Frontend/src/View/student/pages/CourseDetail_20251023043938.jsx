import React, { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { apiFetch } from "../../../utils/api";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./CourseDetailStudent.css"; // CSS riêng cho Student Course Detail
import Swal from "sweetalert2";

// Helper function to get full image URL for avatars
const getFullAvatarUrl = (avatarPath) => {
  if (!avatarPath) return "https://via.placeholder.com/50?text=No+Pic"; // Default placeholder
  if (avatarPath.startsWith("http") || avatarPath.startsWith("blob:")) {
    return avatarPath;
  }
  // Assuming avatars are also in the /uploads directory
  return `http://localhost:8080/uploads/${avatarPath}`;
};

const COMMENTS_PER_PAGE = 5; // Number of root-level comments to show initially

export default function StudentCourseDetail() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Comments state now stores the flat list and we'll build the tree
  const [allFlatComments, setAllFlatComments] = useState([]);
  const [nestedComments, setNestedComments] = useState([]); // This will hold the structured comments

  const [newCommentContent, setNewCommentContent] = useState("");
  const [newCommentRating, setNewCommentRating] = useState(0); // For new root comment with rating (0 means no rating)
  const [replyContent, setReplyContent] = useState({}); // Stores reply content keyed by parent comment ID
  const [showReplyForm, setShowReplyForm] = useState(null); // ID of comment to show reply form for

  const [visibleRootCommentsCount, setVisibleRootCommentsCount] =
    useState(COMMENTS_PER_PAGE);
  const [visibleRepliesCount, setVisibleRepliesCount] = useState({}); // Stores visible replies count keyed by root comment ID

  const blobUrlRef = useRef(null);

  const getFullVideoUrl = useCallback((relativePath) => {
    if (!relativePath) return null;
    if (relativePath.startsWith("blob:") || relativePath.startsWith("http")) {
      return relativePath;
    }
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
      const courseData = await apiFetch(`/student/course/${courseId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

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

      const lessonsData = await apiFetch(
        `/student/course/${courseId}/lessons`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setLessons(lessonsData);

      if (lessonsData.length > 0) {
        setSelectedLesson(lessonsData[0]);
      }

      // Fetch all comments for the course (flat list)
      const commentsData = await apiFetch(
        `/general/comment/course/${courseId}/all-flat`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setAllFlatComments(commentsData);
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

  // Function to build the nested comment structure from a flat list
  const buildNestedComments = useCallback((flatComments) => {
    const rootComments = flatComments.filter(
      (c) => c.parentComment === null || c.parentComment === undefined
    );
    const nested = rootComments.map((root) => {
      // Find replies for this root comment
      const replies = flatComments.filter(
        (c) => c.parentComment && c.parentComment.id === root.id
      );
      return {
        ...root,
        replies: replies.sort((a, b) => new Date(a.date) - new Date(b.date)), // Sort replies by date
      };
    });
    return nested.sort((a, b) => new Date(b.date) - new Date(a.date)); // Sort root comments by date (newest first)
  }, []);

  useEffect(() => {
    if (courseId) {
      fetchCourseDetails();
    }
    return () => {
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }
    };
  }, [courseId, fetchCourseDetails]);

  // Effect to update nested comments whenever allFlatComments changes
  useEffect(() => {
    setNestedComments(buildNestedComments(allFlatComments));
  }, [allFlatComments, buildNestedComments]);

  const handleLessonSelection = (lesson) => {
    setSelectedLesson(lesson);
  };

  const handleNewCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newCommentContent.trim() && newCommentRating === 0) {
      Swal.fire(
        "Lỗi",
        "Vui lòng nhập nội dung bình luận hoặc chọn đánh giá.",
        "error"
      );
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      Swal.fire("Lỗi", "Bạn cần đăng nhập để bình luận.", "error");
      navigate("/login");
      return;
    }

    try {
      const payload = {
        content: newCommentContent,
        rating: newCommentRating,
      };

      // Using the original backend endpoint for creating comments
      await apiFetch(`/general/create/comment/course/${courseId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      Swal.fire("Thành công!", "Bình luận của bạn đã được gửi.", "success");
      setNewCommentContent("");
      setNewCommentRating(0); // Reset rating
      // Re-fetch all comments to update the list
      const updatedCommentsData = await apiFetch(
        `/general/comment/course/${courseId}/all-flat`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setAllFlatComments(updatedCommentsData);
    } catch (err) {
      console.error("Lỗi khi gửi bình luận:", err);
      Swal.fire("Lỗi!", err.message || "Không thể gửi bình luận.", "error");
    }
  };

  const handleReplySubmit = async (e, parentCommentId) => {
    e.preventDefault();
    const content = replyContent[parentCommentId];
    if (!content || !content.trim()) {
      Swal.fire("Lỗi", "Vui lòng nhập nội dung phản hồi.", "error");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      Swal.fire("Lỗi", "Bạn cần đăng nhập để phản hồi.", "error");
      navigate("/login");
      return;
    }

    try {
      const payload = { content };
      // Using the original backend endpoint for replying
      await apiFetch(`/general/reply/comment/${parentCommentId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      Swal.fire("Thành công!", "Phản hồi của bạn đã được gửi.", "success");
      setReplyContent((prev) => ({ ...prev, [parentCommentId]: "" }));
      setShowReplyForm(null); // Hide form after submission
      // Re-fetch all comments to update the list
      const updatedCommentsData = await apiFetch(
        `/general/comment/course/${courseId}/all-flat`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setAllFlatComments(updatedCommentsData);
    } catch (err) {
      console.error("Lỗi khi gửi phản hồi:", err);
      Swal.fire("Lỗi!", err.message || "Không thể gửi phản hồi.", "error");
    }
  };

  const handleToggleReplies = (commentId, totalReplies) => {
    setVisibleRepliesCount((prev) => ({
      ...prev,
      [commentId]: prev[commentId] === 2 ? totalReplies : 2, // Toggle between 2 and all
    }));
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

  const heroStyle = course.image
    ? { backgroundImage: `url(http://localhost:8080/uploads/${course.image})` }
    : {
        backgroundImage: `linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)`,
      };

  const displayedRootComments = nestedComments.slice(
    0,
    visibleRootCommentsCount
  );

  return (
    <div className="student-course-detail-wrapper">
      <header className="student-course-hero-section" style={heroStyle}>
        <div className="student-course-hero-overlay"></div>
        <div className="student-course-hero-content">
          <h1 className="student-page-title">{course.name}</h1>
          <p className="student-course-subtitle">
            <i className="fas fa-chalkboard-teacher"></i> Giáo viên:{" "}
            <strong>{course.teacherName || "Đang cập nhật"}</strong>
          </p>
          {/* Note: `course.rating` and `course.comments` in your original code
              would need to be calculated from the `allFlatComments` if the backend 
              doesn't provide aggregated stats on the course object itself when fetched.
              For now, I'm using placeholder values or direct comment counts.
              You'll need to adapt `course.rating` from `allFlatComments` if needed.*/}
          <div className="student-course-rating">
            <i className="fas fa-star"></i> {course.rating?.toFixed(1) || "N/A"}
            <span>
              {" "}
              (
              {allFlatComments.filter((c) => c.parentComment === null).length ||
                0}{" "}
              đánh giá/bình luận)
            </span>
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

            {/* Comments and Reviews Section */}
            <div className="student-comments-section">
              <h2 className="student-section-title">
                <i className="fas fa-comments"></i> Bình luận & Đánh giá (
                {nestedComments.length})
              </h2>

              {/* Add Comment Form */}
              <div className="student-add-comment-form">
                <h4 className="student-add-comment-title">
                  Thêm bình luận của bạn
                </h4>
                <textarea
                  className="student-comment-textarea"
                  placeholder="Viết bình luận của bạn về khóa học..."
                  value={newCommentContent}
                  onChange={(e) => setNewCommentContent(e.target.value)}
                ></textarea>
                <div className="student-comment-form-footer">
                  <select
                    className="student-rating-select"
                    value={newCommentRating}
                    onChange={(e) =>
                      setNewCommentRating(parseInt(e.target.value))
                    }
                  >
                    <option value="0">Không đánh giá</option>
                    <option value="5">5 Sao</option>
                    <option value="4">4 Sao</option>
                    <option value="3">3 Sao</option>
                    <option value="2">2 Sao</option>
                    <option value="1">1 Sao</option>
                  </select>
                  <button
                    className="student-btn-primary"
                    onClick={handleNewCommentSubmit}
                  >
                    Gửi bình luận
                  </button>
                </div>
              </div>

              {/* Comment List */}
              {nestedComments.length === 0 ? (
                <div className="student-no-comments-message">
                  <i className="fas fa-comment-dots fa-3x"></i>
                  <p>
                    Chưa có bình luận nào cho khóa học này. Hãy là người đầu
                    tiên!
                  </p>
                </div>
              ) : (
                <div className="student-comment-list">
                  {displayedRootComments.map((comment) => (
                    <div key={comment.id} className="student-comment-item">
                      <div className="student-comment-header">
                        <img
                          src={getFullAvatarUrl(comment.user?.avatar)}
                          alt={`${comment.user?.name}'s avatar`}
                          className="student-comment-avatar"
                        />
                        <div className="student-comment-info">
                          <strong className="student-comment-user">
                            {comment.user?.name || "Người dùng ẩn danh"}
                          </strong>
                          {comment.rating > 0 && (
                            <span className="student-comment-rating">
                              {comment.rating} <i className="fas fa-star"></i>
                            </span>
                          )}
                          <span className="student-comment-date">
                            {new Date(comment.date).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <p className="student-comment-content">
                        {comment.content}
                      </p>
                      <div className="student-comment-actions">
                        <button
                          className="student-reply-btn"
                          onClick={() =>
                            setShowReplyForm(
                              showReplyForm === comment.id ? null : comment.id
                            )
                          }
                        >
                          <i className="fas fa-reply"></i> Trả lời
                        </button>
                      </div>

                      {/* Reply Form */}
                      {showReplyForm === comment.id && (
                        <form
                          className="student-add-reply-form"
                          onSubmit={(e) => handleReplySubmit(e, comment.id)}
                        >
                          <textarea
                            className="student-reply-textarea"
                            placeholder="Viết phản hồi của bạn..."
                            value={replyContent[comment.id] || ""}
                            onChange={(e) =>
                              setReplyContent((prev) => ({
                                ...prev,
                                [comment.id]: e.target.value,
                              }))
                            }
                          ></textarea>
                          <div className="student-reply-form-actions">
                            <button
                              type="submit"
                              className="student-btn-primary student-btn-small"
                            >
                              Gửi phản hồi
                            </button>
                            <button
                              type="button"
                              className="student-btn-secondary student-btn-small"
                              onClick={() => setShowReplyForm(null)}
                            >
                              Hủy
                            </button>
                          </div>
                        </form>
                      )}

                      {/* Replies List */}
                      {comment.replies && comment.replies.length > 0 && (
                        <div className="student-replies-list">
                          {comment.replies
                            .slice(0, visibleRepliesCount[comment.id] || 2) // Show 2 or all
                            .map((reply) => (
                              <div
                                key={reply.id}
                                className="student-reply-item"
                              >
                                <img
                                  src={getFullAvatarUrl(reply.user?.avatar)}
                                  alt={`${reply.user?.name}'s avatar`}
                                  className="student-comment-avatar student-reply-avatar"
                                />
                                <div className="student-reply-info">
                                  <strong className="student-reply-user">
                                    {reply.user?.name || "Người dùng ẩn danh"}
                                  </strong>
                                  <span className="student-reply-date">
                                    {new Date(reply.date).toLocaleDateString()}
                                  </span>
                                  <p className="student-reply-content">
                                    {reply.content}
                                  </p>
                                </div>
                              </div>
                            ))}
                          {comment.replies.length > 2 && (
                            <button
                              className="student-show-more-replies-btn"
                              onClick={() =>
                                handleToggleReplies(
                                  comment.id,
                                  comment.replies.length
                                )
                              }
                            >
                              {visibleRepliesCount[comment.id] ===
                              comment.replies.length
                                ? "Ẩn bớt phản hồi"
                                : `Hiển thị thêm ${
                                    comment.replies.length -
                                    (visibleRepliesCount[comment.id] || 2)
                                  } phản hồi`}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  ))}

                  {nestedComments.length > visibleRootCommentsCount && (
                    <button
                      className="student-show-more-comments-btn"
                      onClick={() =>
                        setVisibleRootCommentsCount(nestedComments.length)
                      }
                    >
                      Hiển thị thêm bình luận (
                      {nestedComments.length - visibleRootCommentsCount})
                    </button>
                  )}
                  {nestedComments.length <= visibleRootCommentsCount &&
                    nestedComments.length > COMMENTS_PER_PAGE && (
                      <button
                        className="student-show-more-comments-btn"
                        onClick={() =>
                          setVisibleRootCommentsCount(COMMENTS_PER_PAGE)
                        }
                      >
                        Ẩn bớt bình luận
                      </button>
                    )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
