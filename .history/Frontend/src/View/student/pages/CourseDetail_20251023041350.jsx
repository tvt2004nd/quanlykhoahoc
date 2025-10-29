import React, { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { apiFetch } from "../../../utils/api";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./CourseDetailStudent.css"; // Ensure this CSS file is updated
import Swal from "sweetalert2";

// Constants for display
const COMMENTS_PER_SECTION = 5; // Số lượng bình luận gốc hiển thị ban đầu
const REPLIES_PER_SECTION = 3; // Số lượng trả lời hiển thị ban đầu

// Star rating component for new comment input and editing
const StarRatingInput = ({ rating, setRating, disabled = false }) => {
  return (
    <div className={`std-rating-input ${disabled ? "disabled" : ""}`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <i
          key={star}
          className={`fas fa-star ${
            star <= rating ? "std-star-filled" : "std-star-empty"
          }`}
          onClick={() => !disabled && setRating(star)}
        ></i>
      ))}
    </div>
  );
};

// Helper component for displaying individual comments and their replies
// Modified to use expandedReplies and toggleExpandReplies from parent for nested rendering
const CommentItem = ({
  comment,
  currentUserId,
  currentUserProfile,
  onReplySubmit,
  onEditSubmit,
  onDeleteComment,
  fetchCourseDetails,
  expandedRepliesState, // State từ component cha (CourseDetailStudent)
  toggleExpandReplies, // Hàm toggle từ component cha
  isReply = false, // Thêm prop để xác định đây có phải là reply hay không
}) => {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyContent, setReplyContent] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(comment.content);
  const [editedRating, setEditedRating] = useState(comment.rating || 0);
  const [showActionsMenu, setShowActionsMenu] = useState(false);

  // Khai báo isTopLevelComment ở đây
  const isTopLevelComment = !comment.parentComment || !comment.parentComment.id;

  const defaultAvatar = "https://via.placeholder.com/40/d1d7dc/000000?text=U";

  const isCurrentUserComment =
    currentUserId && comment.user && comment.user.id === currentUserId;

  // Determine which user's profile to display
  const displayedUser = isCurrentUserComment
    ? currentUserProfile
    : comment.user;

  const displayUserName = displayedUser?.name || "Người dùng ẩn danh";

  // FIX: Logic for user avatar URL
  const displayUserAvatar = displayedUser?.avatar
    ? displayedUser.avatar.startsWith("http://") ||
      displayedUser.avatar.startsWith("https://")
      ? displayedUser.avatar
      : `http://localhost:8080/uploads/${
          displayedUser.avatar.startsWith("/")
            ? displayedUser.avatar.substring(1)
            : displayedUser.avatar
        }`
    : defaultAvatar;

  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (replyContent.trim() === "") {
      Swal.fire("Lỗi", "Nội dung bình luận không được để trống.", "error");
      return;
    }
    await onReplySubmit(comment.id, replyContent);
    setReplyContent("");
    setShowReplyForm(false);
    toggleExpandReplies(comment.id); // Expand replies section after submitting a new reply
  };

  const handleEditClick = () => {
    setIsEditing(true);
    setEditedContent(comment.content);
    setEditedRating(comment.rating || 0);
    setShowActionsMenu(false);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditedContent(comment.content);
    setEditedRating(comment.rating || 0);
  };

  const handleSaveEdit = async () => {
    if (editedContent.trim() === "") {
      Swal.fire("Lỗi", "Nội dung bình luận không được để trống.", "error");
      return;
    }

    // isTopLevelComment đã được khai báo ở đầu component

    // Only send rating for top-level comments
    const ratingToSubmit = isTopLevelComment ? editedRating : 0;

    await onEditSubmit(comment.id, editedContent, ratingToSubmit);
    setIsEditing(false);
    fetchCourseDetails(); // Re-fetch after edit
  };

  const handleDeleteClick = async () => {
    setShowActionsMenu(false);
    Swal.fire({
      title: "Bạn có chắc chắn?",
      text: "Bạn sẽ không thể hoàn tác thao tác này!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Có, xóa nó!",
      cancelButtonText: "Hủy",
    }).then(async (result) => {
      if (result.isConfirmed) {
        await onDeleteComment(comment.id);
        fetchCourseDetails();
      }
    });
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <i
          key={i}
          className={`fas fa-star ${
            i <= rating ? "std-star-filled" : "std-star-empty"
          }`}
        ></i>
      );
    }
    return stars;
  };

  const canEditOrDelete = isCurrentUserComment;

  // Sort replies by date (newest first for display, as in LessonAdmin)
  const sortedReplies = comment.replies
    ? [...comment.replies].sort((a, b) => new Date(b.date) - new Date(a.date))
    : [];

  const repliesToDisplay = expandedRepliesState
    ? sortedReplies
    : sortedReplies.slice(0, REPLIES_PER_SECTION);
  const hasMoreReplies = sortedReplies.length > REPLIES_PER_SECTION;

  return (
    <div className={`std-comment-item ${isReply ? "std-reply-nested" : ""}`}>
      <div className="std-comment-header">
        <img
          src={displayUserAvatar}
          alt={displayUserName}
          className="std-comment-avatar"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = defaultAvatar;
          }} // Fallback for broken images
        />
        <div className="std-comment-info">
          <strong className="std-comment-user">{displayUserName}</strong>
          <span className="std-comment-date">
            {new Date(comment.date).toLocaleDateString("vi-VN", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
          {isTopLevelComment && comment.rating > 0 && (
            <span className="std-comment-rating">
              {renderStars(comment.rating)}
            </span>
          )}
        </div>
        {canEditOrDelete && !isEditing && (
          <div className="std-comment-actions-menu">
            <button
              className="std-menu-toggle-btn"
              onClick={() => setShowActionsMenu(!showActionsMenu)}
            >
              <i className="fas fa-ellipsis-v"></i>
            </button>
            {showActionsMenu && (
              <div className="std-actions-dropdown">
                <button className="std-action-item" onClick={handleEditClick}>
                  <i className="fas fa-edit"></i> Sửa
                </button>
                <button
                  className="std-action-item std-action-delete"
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
        <div className="std-edit-comment-form">
          <textarea
            className="std-comment-textarea"
            value={editedContent}
            onChange={(e) => setEditedContent(e.target.value)}
            rows="3"
          ></textarea>
          {isTopLevelComment && ( // Sử dụng isTopLevelComment ở đây
            <div className="std-edit-rating-input">
              <StarRatingInput
                rating={editedRating}
                setRating={setEditedRating}
              />
            </div>
          )}
          <div className="std-edit-form-actions">
            <button
              className="std-btn-small std-btn-primary"
              onClick={handleSaveEdit}
            >
              <i className="fas fa-save"></i> Lưu
            </button>
            <button
              className="std-btn-small std-btn-secondary"
              onClick={handleCancelEdit}
            >
              <i className="fas fa-times"></i> Hủy
            </button>
          </div>
        </div>
      ) : (
        <p className="std-comment-content">{comment.content}</p>
      )}
      {!isEditing && (
        <div className="std-comment-actions-footer">
          <button
            className="std-btn-reply"
            onClick={() => setShowReplyForm(!showReplyForm)}
          >
            <i className="fas fa-reply"></i> Trả lời
          </button>
          {sortedReplies.length > 0 && (
            <button
              className="std-btn-view-replies"
              onClick={() => toggleExpandReplies(comment.id)} // Sử dụng toggle từ cha
            >
              <i
                className={`fas fa-caret-${
                  expandedRepliesState ? "up" : "down"
                }`}
              ></i>
              {expandedRepliesState ? "Ẩn" : "Xem"} {sortedReplies.length} phản
              hồi
            </button>
          )}
        </div>
      )}
      {showReplyForm && (
        <form onSubmit={handleReplySubmit} className="std-add-reply-form">
          <textarea
            className="std-comment-textarea"
            placeholder="Viết câu trả lời của bạn..."
            value={replyContent}
            onChange={(e) => setReplyContent(e.target.value)}
            rows="3"
          ></textarea>
          <div className="std-reply-form-actions">
            <button type="submit" className="std-btn-primary std-btn-small">
              Gửi trả lời
            </button>
            <button
              type="button"
              className="std-btn-secondary std-btn-small"
              onClick={() => setShowReplyForm(false)}
            >
              Hủy
            </button>
          </div>
        </form>
      )}
      {/* Recursively render replies within the same component */}
      {sortedReplies.length > 0 && (
        <div className="std-comment-replies-container">
          {repliesToDisplay.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              currentUserId={currentUserId}
              currentUserProfile={currentUserProfile}
              onReplySubmit={onReplySubmit}
              onEditSubmit={onEditSubmit}
              onDeleteComment={onDeleteComment}
              fetchCourseDetails={fetchCourseDetails}
              expandedRepliesState={expandedRepliesState[reply.id]} // Truyền trạng thái mở rộng cho từng reply
              toggleExpandReplies={toggleExpandReplies}
              isReply={true} // Đánh dấu là reply
            />
          ))}
          {hasMoreReplies && !expandedRepliesState && (
            <button
              className="std-show-more-replies-button"
              onClick={() => toggleExpandReplies(comment.id)}
            >
              Xem tất cả {sortedReplies.length} phản hồi
            </button>
          )}
          {expandedRepliesState && (
            <button
              className="std-hide-replies-button"
              onClick={() => toggleExpandReplies(comment.id)}
            >
              Thu gọn phản hồi
            </button>
          )}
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
  const [comments, setComments] = useState([]); // State for top-level comments (tree structure)
  const [newCommentContent, setNewCommentContent] = useState("");
  const [newCommentRating, setNewCommentRating] = useState(0);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [currentUserProfile, setCurrentUserProfile] = useState(null);
  const [hasUserRated, setHasUserRated] = useState(false);
  const [averageRating, setAverageRating] = useState(0);
  const [totalCommentsCount, setTotalCommentsCount] = useState(0); // Total top-level comments for summary

  // State for root comments expansion ("Hiển thị thêm")
  const [visibleRootCommentCount, setVisibleRootCommentCount] =
    useState(COMMENTS_PER_SECTION);
  // State for replies expansion { commentId: boolean }
  const [expandedReplies, setExpandedReplies] = useState({});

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
      setCurrentUserProfile({
        id: profile.id,
        name: profile.fullName || profile.name,
        avatar: profile.avatar || profile.avatarUrl,
      });
      if (profile && profile.id) {
        setCurrentUserId(profile.id);
      }
    } catch (err) {
      console.error("Lỗi khi tải thông tin người dùng hiện tại:", err);
      setCurrentUserProfile(null);
    }
  }, []);

  const buildCommentTree = useCallback((commentList) => {
    const commentMap = new Map();
    const rootComments = [];

    // Normalize and populate map
    commentList.forEach((comment) => {
      const normalizedComment = {
        ...comment,
        user: {
          id: comment.user?.id,
          avatar: comment.user?.avatar || null,
          name:
            comment.user?.fullName ||
            comment.user?.name ||
            "Người dùng ẩn danh",
        },
        replies: [], // Ensure an empty array for replies initially
      };
      commentMap.set(comment.id, normalizedComment);
    });

    // Build tree
    commentList.forEach((comment) => {
      const currentComment = commentMap.get(comment.id);
      if (currentComment) {
        if (comment.parentComment && comment.parentComment.id) {
          const parent = commentMap.get(comment.parentComment.id);
          if (parent) {
            parent.replies.push(currentComment);
          } else {
            // If parent not found, treat as root to avoid losing data
            rootComments.push(currentComment);
          }
        } else {
          rootComments.push(currentComment);
        }
      }
    });

    // Sort replies newest first
    rootComments.forEach((comment) => {
      if (comment.replies && comment.replies.length > 0) {
        comment.replies.sort((a, b) => new Date(b.date) - new Date(a.date));
      }
    });

    // Sort root comments newest first
    return rootComments.sort((a, b) => new Date(b.date) - new Date(a.date));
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
      await fetchCurrentUserProfile(token);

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

      if (lessonsData.length > 0 && !selectedLesson) {
        setSelectedLesson(lessonsData[0]);
      }

      const rawCommentsFromCourseData = await apiFetch(
        `/general/comment/course/${courseId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const processedComments = buildCommentTree(rawCommentsFromCourseData);
      setComments(processedComments);

      let sumRatings = 0;
      let countRatings = 0;
      let countTopLevelComments = 0;

      processedComments.forEach((comment) => {
        // Chỉ đếm comment cấp cao nhất để hiển thị tổng số lượng
        if (!comment.parentComment || !comment.parentComment.id) {
          countTopLevelComments++;
        }
        if (
          comment.rating > 0 &&
          (!comment.parentComment || !comment.parentComment.id)
        ) {
          sumRatings += comment.rating;
          countRatings++;
        }
      });

      setAverageRating(countRatings > 0 ? sumRatings / countRatings : 0);
      setTotalCommentsCount(countTopLevelComments);

      // Check if user has rated for top-level comments (rating > 0)
      const userHasRatedCourse = processedComments.some(
        (comment) =>
          comment.user?.id === currentUserId &&
          comment.rating > 0 &&
          (!comment.parentComment || !comment.parentComment.id)
      );
      setHasUserRated(userHasRatedCourse);

      // Reset visible comments and expanded replies states on fetch
      setVisibleRootCommentCount(COMMENTS_PER_SECTION);
      setExpandedReplies({});
    } catch (err) {
      console.error("Lỗi khi tải chi tiết khóa học cho Student:", err);
      if (
        err.message.includes("401") ||
        (err.response && err.response.status === 401) ||
        err.message.includes("đã hết hạn")
      ) {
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
  }, [
    courseId,
    navigate,
    fetchCurrentUserProfile,
    currentUserId,
    buildCommentTree,
    selectedLesson, // This dependency might cause unnecessary re-fetches if selectedLesson changes. Consider if it's strictly needed here.
  ]);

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

  const handleLessonSelection = (lesson) => {
    setSelectedLesson(lesson);
  };

  const handleAddComment = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      Swal.fire("Lỗi", "Bạn cần đăng nhập để bình luận.", "error");
      return;
    }
    if (newCommentContent.trim() === "" && newCommentRating === 0) {
      Swal.fire(
        "Lỗi",
        "Nội dung bình luận hoặc đánh giá sao không được để trống.",
        "error"
      );
      return;
    }

    if (newCommentRating > 0 && hasUserRated) {
      Swal.fire(
        "Lỗi",
        "Bạn đã đánh giá sao cho khóa học này rồi. Vui lòng sửa bình luận hiện có nếu bạn muốn thay đổi đánh giá, hoặc chỉ gửi bình luận không có đánh giá.",
        "error"
      );
      return;
    }

    try {
      await apiFetch(`/general/create/comment/course/${courseId}`, {
        method: "POST",
        body: {
          content: newCommentContent,
          rating: newCommentRating,
        },
      });

      Swal.fire("Thành công", "Bình luận của bạn đã được gửi.", "success");
      setNewCommentContent("");
      setNewCommentRating(0);
      fetchCourseDetails();
    } catch (err) {
      Swal.fire(
        "Lỗi",
        err.message || "Không thể gửi bình luận. Vui lòng thử lại.",
        "error"
      );
      console.error("Lỗi khi gửi bình luận:", err);
    }
  };

  const handleReplyComment = async (parentCommentId, replyContent) => {
    const token = localStorage.getItem("token");
    if (!token) {
      Swal.fire("Lỗi", "Bạn cần đăng nhập để trả lời bình luận.", "error");
      return;
    }
    if (replyContent.trim() === "") {
      Swal.fire("Lỗi", "Nội dung trả lời không được để trống.", "error");
      return;
    }

    try {
      await apiFetch(`/general/reply/comment/${parentCommentId}`, {
        method: "POST",
        body: {
          content: replyContent,
          rating: 0, // Replies do not have ratings
        },
      });

      Swal.fire("Thành công", "Trả lời của bạn đã được gửi.", "success");
      fetchCourseDetails();
    } catch (err) {
      Swal.fire(
        "Lỗi",
        err.message || "Không thể gửi trả lời. Vui lòng thử lại.",
        "error"
      );
      console.error("Lỗi khi gửi trả lời:", err);
    }
  };

  const handleEditComment = async (commentId, content, rating) => {
    const token = localStorage.getItem("token");
    if (!token) {
      Swal.fire("Lỗi", "Bạn cần đăng nhập để chỉnh sửa bình luận.", "error");
      return;
    }
    if (content.trim() === "") {
      Swal.fire("Lỗi", "Nội dung bình luận không được để trống.", "error");
      return;
    }

    try {
      const queryParams = new URLSearchParams();
      queryParams.append("content", content);
      // Only append rating if it's for a top-level comment and not null/undefined
      // The backend (CommentService) already handles if it's a reply (sets rating to 0)
      if (rating !== null && rating !== undefined) {
        queryParams.append("rating", rating.toString());
      }

      await apiFetch(
        `/general/edit/comment/${commentId}?${queryParams.toString()}`,
        {
          method: "PUT",
        }
      );

      Swal.fire("Thành công", "Chỉnh sửa bình luận thành công!", "success");
      fetchCourseDetails();
    } catch (err) {
      Swal.fire(
        "Lỗi",
        err.message || "Không thể chỉnh sửa bình luận. Vui lòng thử lại.",
        "error"
      );
      console.error("Lỗi khi chỉnh sửa bình luận:", err);
    }
  };

  const handleDeleteComment = async (commentId) => {
    const token = localStorage.getItem("token");
    if (!token) {
      Swal.fire("Lỗi", "Bạn cần đăng nhập để xóa bình luận.", "error");
      return;
    }

    try {
      await apiFetch(`/general/delete/comment/${commentId}`, {
        method: "DELETE",
      });

      Swal.fire("Đã xóa!", "Bình luận đã được xóa.", "success");
      fetchCourseDetails();
    } catch (err) {
      Swal.fire(
        "Lỗi",
        err.message || "Không thể xóa bình luận. Vui lòng thử lại.",
        "error"
      );
      console.error("Lỗi khi xóa bình luận:", err);
    }
  };

  const renderAverageStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating - fullStars >= 0.5;

    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        stars.push(<i key={i} className="fas fa-star std-star-filled"></i>);
      } else if (hasHalfStar && i === fullStars + 1) {
        stars.push(
          <i key={i} className="fas fa-star-half-alt std-star-filled"></i>
        );
      } else {
        stars.push(<i key={i} className="far fa-star std-star-empty"></i>);
      }
    }
    return stars;
  };

  const handleShowMoreRootComments = () => {
    setVisibleRootCommentCount((prevCount) => prevCount + COMMENTS_PER_SECTION);
  };

  const handleHideRootComments = () => {
    setVisibleRootCommentCount(COMMENTS_PER_SECTION);
  };

  const toggleExpandReplies = useCallback((commentId) => {
    setExpandedReplies((prev) => ({
      ...prev,
      [commentId]: !prev[commentId],
    }));
  }, []);

  const rootCommentsToDisplay = comments.slice(0, visibleRootCommentCount);
  const hasMoreRootComments = comments.length > visibleRootCommentCount;

  if (loading) {
    return (
      <div className="std-course-detail-wrapper std-loading-state">
        <div className="std-loading-spinner">
          <i className="fas fa-spinner fa-spin fa-3x"></i>
          <p>Đang tải chi tiết khóa học...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="std-course-detail-wrapper std-error-state">
        <h1 className="std-page-title">
          <i className="fas fa-book-open"></i> Chi tiết khóa học
        </h1>
        <div className="std-error-message-box">
          <i className="fas fa-exclamation-triangle fa-2x"></i>
          <p>{error}</p>
          {error.includes("đăng nhập lại") && (
            <button
              className="std-btn-primary"
              onClick={() => navigate("/login")}
            >
              Đăng nhập ngay
            </button>
          )}
          <button
            className="std-btn-secondary"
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
      <div className="std-course-detail-wrapper std-no-data-state">
        <h1 className="std-page-title">
          <i className="fas fa-book-open"></i> Chi tiết khóa học
        </h1>
        <div className="std-no-data-message">
          <i className="fas fa-exclamation-circle fa-4x"></i>
          <h2>Không tìm thấy khóa học này.</h2>
          <p>Mã khóa học không hợp lệ hoặc không tồn tại.</p>
          <button
            className="std-btn-primary"
            onClick={() => navigate("/student/my-courses")}
          >
            Quay lại Khóa học của tôi
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="std-course-detail-wrapper">
      <header className="std-hero-section">
        <div className="std-hero-content">
          <h1 className="std-hero-title">Khám phá tri thức mới mỗi ngày</h1>
          <p className="std-hero-subtitle">
            Hàng ngàn khóa học chất lượng cao đang chờ đón bạn.
          </p>
          <div className="std-search-bar animated-input">
            <input
              type="text"
              placeholder="Tìm kiếm khóa học hoặc giáo viên..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Tìm kiếm khóa học hoặc giáo viên"
            />
            <i className="fas fa-search std-search-icon"></i>
          </div>
        </div>
      </header>

      <div className="std-course-detail-container">
        <div className="std-lessons-content-grid">
          <div className="std-lessons-sidebar">
            <div className="std-course-info-card">
              <h3>{course.name}</h3>
              <p className="std-course-sidebar-description">
                {course.description}
              </p>
              <p className="std-course-subtitle">
                <i className="fas fa-chalkboard-teacher"></i> Giáo viên:{" "}
                <strong>{course.teacherName || "Đang cập nhật"}</strong>
              </p>
            </div>

            <div className="std-lesson-list-card">
              <div className="std-lesson-list-card-header">
                <h4>
                  <i className="fas fa-list-alt"></i> Danh sách bài học (
                  {lessons.length})
                </h4>
              </div>

              {lessons.length === 0 ? (
                <p className="std-no-lessons-message">
                  Chưa có bài học nào trong khóa học này.
                </p>
              ) : (
                <ul className="std-lesson-items-nav">
                  {lessons.map((lesson) => (
                    <li
                      key={lesson.id}
                      className={`std-lesson-item-nav ${
                        selectedLesson && selectedLesson.id === lesson.id
                          ? "active"
                          : ""
                      }`}
                      onClick={() => handleLessonSelection(lesson)}
                    >
                      <span
                        className="std-lesson-title-clickable"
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

          <div className="std-lessons-main-content">
            <div className="std-video-player-section">
              {selectedLesson ? (
                <>
                  <h2>{selectedLesson.title}</h2>
                  {selectedLesson.videoUrl ? (
                    <div className="std-video-wrapper">
                      <video
                        controls
                        className="std-lesson-video"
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
                    <div className="std-no-video-message">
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
                <div className="std-no-lesson-selected">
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

            <div className="std-comments-section">
              <h2 className="std-section-title">
                <i className="fas fa-comments"></i> Bình luận & Đánh giá
              </h2>

              <div className="std-course-rating-summary">
                <div className="std-average-rating-display">
                  <span className="std-rating-value">
                    {averageRating.toFixed(1)}{" "}
                  </span>
                  <span className="std-rating-stars">
                    {renderAverageStars(averageRating)}
                  </span>
                </div>
                <div className="std-total-comments-display">
                  <i className="fas fa-comment"></i> {totalCommentsCount} Bình
                  luận
                </div>
              </div>

              <div className="std-add-comment-form">
                <h4 className="std-add-comment-title">
                  Thêm bình luận của bạn
                </h4>
                <textarea
                  className="std-comment-textarea"
                  placeholder="Viết bình luận của bạn về khóa học..."
                  value={newCommentContent}
                  onChange={(e) => setNewCommentContent(e.target.value)}
                ></textarea>
                <div className="std-comment-form-footer">
                  {hasUserRated ? (
                    <span className="std-rated-message">
                      Bạn đã đánh giá khóa học này. Không thể gửi thêm đánh giá
                      sao mới.
                    </span>
                  ) : (
                    <StarRatingInput
                      rating={newCommentRating}
                      setRating={setNewCommentRating}
                    />
                  )}
                  <button
                    className="std-btn-primary"
                    onClick={handleAddComment}
                  >
                    Gửi bình luận
                  </button>
                </div>
              </div>

              {comments.length > 0 ? (
                <div className="std-comment-list">
                  {rootCommentsToDisplay.map((comment) => (
                    <CommentItem
                      key={comment.id}
                      comment={comment}
                      currentUserId={currentUserId}
                      currentUserProfile={currentUserProfile}
                      onReplySubmit={handleReplyComment}
                      onEditSubmit={handleEditComment}
                      onDeleteComment={handleDeleteComment}
                      fetchCourseDetails={fetchCourseDetails}
                      expandedRepliesState={expandedReplies[comment.id]}
                      toggleExpandReplies={toggleExpandReplies}
                      isReply={false}
                    />
                  ))}

                  {hasMoreRootComments && (
                    <button
                      className="std-show-more-comments-button"
                      onClick={handleShowMoreRootComments}
                    >
                      Xem thêm bình luận
                    </button>
                  )}
                  {!hasMoreRootComments &&
                    comments.length > COMMENTS_PER_SECTION && (
                      <button
                        className="std-hide-comments-button"
                        onClick={handleHideRootComments}
                      >
                        Thu gọn bình luận
                      </button>
                    )}
                </div>
              ) : (
                <div className="std-no-comments-message">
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
