// src/components/student/pages/CourseDetailStudent/CourseDetailStudent.jsx
import React, { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { apiFetch } from "../../../utils/api";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./CourseDetailStudent.css";
import Swal from "sweetalert2";

// ... (StarRatingInput component remains the same)

// Helper component for displaying individual comments and their replies
const CommentItem = ({
  comment,
  currentUserId,
  currentUserProfile, // <-- NEW PROP
  onReplySubmit,
  onEditSubmit,
  onDeleteComment,
  fetchCourseDetails,
}) => {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyContent, setReplyContent] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(comment.content);
  const [editedRating, setEditedRating] = useState(comment.rating || 0);
  const [showActionsMenu, setShowActionsMenu] = useState(false);

  const defaultAvatar = "https://via.placeholder.com/40/d1d7dc/000000?text=U";

  // Determine which user info to display
  const isCurrentUserComment =
    currentUserId && comment.user && comment.user.id === currentUserId;
  const displayedUser = isCurrentUserComment
    ? currentUserProfile
    : comment.user;

  // Fallback for user info if not available
  const displayUserName = displayedUser?.fullName || "Người dùng ẩn danh";
  const displayUserAvatar =
    displayedUser?.avatar || displayedUser?.avatarUrl || defaultAvatar; // assuming currentUserProfile might have 'avatar', comment.user might have 'avatarUrl'

  // ... (handleReplySubmit, handleEditClick, handleCancelEdit, handleSaveEdit, handleDeleteClick remain mostly the same)
  // Inside handleDeleteClick:
  // After `Swal.fire` and `if (result.isConfirmed)` block:
  // await onDeleteComment(comment.id);
  // fetchCourseDetails(); // Re-fetch comments after deletion to update UI

  // Function to render stars for display
  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <i
          key={i}
          className={`fas fa-star ${
            i <= rating ? "student-star-filled" : "student-star-empty"
          }`}
        ></i>
      );
    }
    return stars;
  };

  const isTopLevelComment =
    comment.parentComment === null ||
    (typeof comment.parentComment === "object" && !comment.parentComment.id);
  // canEditOrDelete logic now depends on `isCurrentUserComment`
  const canEditOrDelete = isCurrentUserComment;

  return (
    <div className="student-comment-item">
      <div className="student-comment-header">
        <img
          src={displayUserAvatar} // Use determined avatar
          alt={displayUserName} // Use determined name
          className="student-comment-avatar"
        />
        <div className="student-comment-info">
          <strong className="student-comment-user">
            {displayUserName} {/* Use determined name */}
          </strong>
          <span className="student-comment-date">
            {new Date(comment.date).toLocaleDateString("vi-VN")}
          </span>
          {isTopLevelComment && comment.rating > 0 && (
            <span className="student-comment-rating">
              {renderStars(comment.rating)}
            </span>
          )}
        </div>
        {canEditOrDelete && !isEditing && (
          <div className="student-comment-actions-menu">
            <button
              className="student-menu-toggle-btn"
              onClick={() => setShowActionsMenu(!showActionsMenu)}
            >
              <i className="fas fa-ellipsis-v"></i>
            </button>
            {showActionsMenu && (
              <div className="student-actions-dropdown">
                <button
                  className="student-action-item"
                  onClick={handleEditClick}
                >
                  <i className="fas fa-edit"></i> Sửa
                </button>
                <button
                  className="student-action-item student-action-delete"
                  onClick={handleDeleteClick}
                >
                  <i className="fas fa-trash-alt"></i> Xóa
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {isEditing ? (
        <div className="student-edit-comment-form">
          <textarea
            className="student-comment-textarea"
            value={editedContent}
            onChange={(e) => setEditedContent(e.target.value)}
            rows="3"
          ></textarea>
          {isTopLevelComment && (
            <div className="student-edit-rating-input">
              <StarRatingInput
                rating={editedRating}
                setRating={setEditedRating}
              />
            </div>
          )}
          <div className="student-edit-form-actions">
            <button
              className="student-btn-small student-btn-primary"
              onClick={handleSaveEdit}
            >
              <i className="fas fa-save"></i> Lưu
            </button>
            <button
              className="student-btn-small student-btn-secondary"
              onClick={handleCancelEdit}
            >
              <i className="fas fa-times"></i> Hủy
            </button>
          </div>
        </div>
      ) : (
        <p className="student-comment-content">{comment.content}</p>
      )}

      {!isEditing && isTopLevelComment && (
        <button
          className="student-btn-reply"
          onClick={() => setShowReplyForm(!showReplyForm)}
        >
          <i className="fas fa-reply"></i> Trả lời
        </button>
      )}

      {showReplyForm && (
        <form onSubmit={handleReplySubmit} className="student-add-reply-form">
          <textarea
            className="student-comment-textarea"
            placeholder="Viết câu trả lời của bạn..."
            value={replyContent}
            onChange={(e) => setReplyContent(e.target.value)}
            rows="3"
          ></textarea>
          <div className="student-reply-form-actions">
            <button
              type="submit"
              className="student-btn-primary student-btn-small"
            >
              Gửi trả lời
            </button>
            <button
              type="button"
              className="student-btn-secondary student-btn-small"
              onClick={() => setShowReplyForm(false)}
            >
              Hủy
            </button>
          </div>
        </form>
      )}

      {comment.replies && comment.replies.length > 0 && (
        <div className="student-comment-replies">
          {comment.replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              currentUserId={currentUserId}
              currentUserProfile={currentUserProfile} // <-- Pass down
              onReplySubmit={onReplySubmit}
              onEditSubmit={onEditSubmit}
              onDeleteComment={onDeleteComment}
              fetchCourseDetails={fetchCourseDetails}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default function StudentCourseDetail() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [comments, setComments] = useState([]);
  const [newCommentContent, setNewCommentContent] = useState("");
  const [newCommentRating, setNewCommentRating] = useState(0);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [currentUserProfile, setCurrentUserProfile] = useState(null); // <-- NEW STATE FOR CURRENT USER PROFILE
  const [hasUserRated, setHasUserRated] = useState(false);
  const [averageRating, setAverageRating] = useState(0);
  const [totalCommentsCount, setTotalCommentsCount] = useState(0);

  const blobUrlRef = useRef(null);

  const getFullVideoUrl = useCallback((relativePath) => {
    if (!relativePath) return null;
    if (relativePath.startsWith("blob:") || relativePath.startsWith("http")) {
      return relativePath;
    }
    return `http://localhost:8080${relativePath}`;
  }, []);

  const fetchCurrentUserProfile = useCallback(async (token) => {
    try {
      const profile = await apiFetch(`/student/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCurrentUserProfile(profile);
      // You can also get userId from here instead of decoding JWT if preferred,
      // but decoding JWT ensures you have userId early.
      if (profile && profile.id) {
        setCurrentUserId(profile.id);
      }
    } catch (err) {
      console.error("Lỗi khi tải thông tin người dùng hiện tại:", err);
      setCurrentUserProfile(null);
      // Handle error, e.g., token expired
      if (err.message.includes("401")) {
        // This might happen if JWT is valid but `/student/me` fails for other reasons
        // The main fetchCourseDetails will catch 401 for course data
      }
    }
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
      // Decode JWT to get current user ID (still good for early ID)
      let userIdFromToken = null;
      try {
        const base64Url = token.split(".")[1];
        const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
        const jsonPayload = decodeURIComponent(
          atob(base64)
            .split("")
            .map(function (c) {
              return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
            })
            .join("")
        );
        const decodedToken = JSON.parse(jsonPayload);
        userIdFromToken = decodedToken.userId;
        setCurrentUserId(userIdFromToken);
      } catch (decodeError) {
        console.warn(
          "Could not decode JWT token to get current user ID:",
          decodeError
        );
        setCurrentUserId(null);
      }

      // Fetch current user's full profile (fullName, avatar)
      await fetchCurrentUserProfile(token); // <-- CALL NEW FUNCTION HERE

      const courseData = await apiFetch(`/student/course/${courseId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      let teacherName = "Đang cập nhật";
      try {
        const teacherData = await apiFetch(
          `/student/course/teacher/${courseId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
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
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setLessons(lessonsData);

      if (lessonsData.length > 0) {
        setSelectedLesson(lessonsData[0]);
      }

      const rawCommentsFromCourseData = courseData.comments || [];
      const buildCommentTree = (commentList) => {
        const commentMap = new Map();
        const rootComments = [];

        commentList.forEach((comment) => {
          commentMap.set(comment.id, { ...comment, replies: [] });
        });

        commentList.forEach((comment) => {
          const currentComment = commentMap.get(comment.id);
          if (currentComment) {
            if (
              comment.parentComment === null ||
              (typeof comment.parentComment === "object" &&
                !comment.parentComment?.id)
            ) {
              rootComments.push(currentComment);
            } else if (comment.parentComment && comment.parentComment.id) {
              const parent = commentMap.get(comment.parentComment.id);
              if (parent) {
                parent.replies.push(currentComment);
              } else {
                console.warn(
                  `Orphaned reply: Comment ID ${comment.id} refers to non-existent parent ID ${comment.parentComment.id}. It will be treated as a root comment.`
                );
                rootComments.push(currentComment);
              }
            } else {
              console.warn(
                `Unexpected parentComment structure for Comment ID ${comment.id}. Treating as root comment.`,
                comment.parentComment
              );
              rootComments.push(currentComment);
            }
          }
        });

        rootComments.forEach((comment) => {
          if (comment.replies && comment.replies.length > 0) {
            comment.replies.sort((a, b) => new Date(a.date) - new Date(b.date));
          }
        });

        return rootComments.sort((a, b) => new Date(a.date) - new Date(b.date));
      };

      const processedComments = buildCommentTree(rawCommentsFromCourseData);
      setComments(processedComments);

      let sumRatings = 0;
      let countRatings = 0;
      let countTopLevelComments = 0;

      processedComments.forEach((comment) => {
        countTopLevelComments++;
        if (comment.rating > 0) {
          sumRatings += comment.rating;
          countRatings++;
        }
      });

      setAverageRating(countRatings > 0 ? sumRatings / countRatings : 0);
      setTotalCommentsCount(countTopLevelComments);

      const userHasRated = processedComments.some(
        (comment) => comment.user?.id === userIdFromToken && comment.rating > 0
      );
      setHasUserRated(userHasRated);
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
  }, [courseId, navigate, fetchCurrentUserProfile]); // Add fetchCurrentUserProfile to dependencies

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

  // ... (handleLessonSelection, handleAddComment, handleReplyComment, handleEditComment, handleDeleteComment remain the same)
  // Ensure handleDeleteComment calls fetchCourseDetails() after successful deletion
  // Ensure handleEditComment calls fetchCourseDetails() (or is called by CommentItem) after successful edit

  const renderAverageStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating - fullStars >= 0.5;

    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        stars.push(<i key={i} className="fas fa-star student-star-filled"></i>);
      } else if (hasHalfStar && i === fullStars + 1) {
        stars.push(
          <i key={i} className="fas fa-star-half-alt student-star-filled"></i>
        );
      } else {
        stars.push(<i key={i} className="far fa-star student-star-empty"></i>);
      }
    }
    return stars;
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

  return (
    <div className="student-course-detail-wrapper">
      <header className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">Khám phá tri thức mới mỗi ngày</h1>
          <p className="hero-subtitle">
            Hàng ngàn khóa học chất lượng cao đang chờ đón bạn.
          </p>
          <div className="search-bar animated-input">
            <input
              type="text"
              placeholder="Tìm kiếm khóa học hoặc giáo viên..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Tìm kiếm khóa học hoặc giáo viên"
            />
            <i className="fas fa-search search-icon"></i>
          </div>
        </div>
      </header>

      <div className="student-course-detail-container">
        <div className="student-lessons-content-grid">
          <div className="student-lessons-sidebar">
            <div className="student-course-info-card">
              <h3>{course.name}</h3>
              <p className="student-course-sidebar-description">
                {course.description}
              </p>
              <p className="student-course-subtitle">
                <i className="fas fa-chalkboard-teacher"></i> Giáo viên:{" "}
                <strong>{course.teacherName || "Đang cập nhật"}</strong>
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

            <div className="student-comments-section">
              <h2 className="student-section-title">
                <i className="fas fa-comments"></i> Bình luận & Đánh giá
              </h2>

              {/* Display Average Rating and Total Comments Count */}
              <div className="student-course-rating-summary">
                <div className="student-average-rating-display">
                  <span className="student-rating-value">
                    {averageRating.toFixed(1)}{" "}
                  </span>
                  <span className="student-rating-stars">
                    {renderAverageStars(averageRating)}
                  </span>
                </div>
                <div className="student-total-comments-display">
                  <i className="fas fa-comment"></i> {totalCommentsCount} Bình
                  luận
                </div>
              </div>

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
                  {hasUserRated ? (
                    <span className="student-rated-message">
                      Bạn đã đánh giá khóa học này. Không thể gửi thêm đánh giá
                      sao mới.
                    </span>
                  ) : (
                    <StarRatingInput
                      rating={newCommentRating}
                      setRating={setNewCommentRating}
                      disabled={hasUserRated}
                    />
                  )}
                  <button
                    className="student-btn-primary"
                    onClick={handleAddComment}
                  >
                    Gửi bình luận
                  </button>
                </div>
              </div>

              {/* Render top-level comments (which now contain their nested replies) */}
              {comments.length > 0 ? (
                <div className="student-comment-list">
                  {comments.map((comment) => (
                    <CommentItem
                      key={comment.id}
                      comment={comment}
                      currentUserId={currentUserId}
                      currentUserProfile={currentUserProfile} // <-- Pass this prop down
                      onReplySubmit={handleReplyComment}
                      onEditSubmit={handleEditComment}
                      onDeleteComment={handleDeleteComment}
                      fetchCourseDetails={fetchCourseDetails}
                    />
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
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
