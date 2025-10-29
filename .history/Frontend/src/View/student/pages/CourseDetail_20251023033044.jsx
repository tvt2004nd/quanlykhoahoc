import React, { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { apiFetch } from "../../../utils/api";
import Swal from "sweetalert2";
import "@fortawesome/fontawesome-free/css/all.min.css"; // Giữ lại cho các icon khác
import "./CourseDetailStudent.css"; // Đảm bảo file CSS này tồn tại và được cập nhật

const COMMENTS_PER_PAGE = 5; // Số lượng bình luận cấp cao nhất hiển thị ban đầu
const COMMENTS_PER_REPLY_SECTION = 3; // Số lượng reply hiển thị ban đầu cho mỗi phần

// Component để nhập và chỉnh sửa đánh giá sao
const StarRatingInput = ({ rating, setRating, disabled = false }) => {
  const fullStarIcon = "★";
  const emptyStarIcon = "☆";

  return (
    <div className={`std-rating-input ${disabled ? "disabled" : ""}`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={`star ${star <= rating ? "full-star" : "empty-star"}`}
          onClick={() => !disabled && setRating(star)}
          style={{ cursor: disabled ? "default" : "pointer" }}
        >
          {star <= rating ? fullStarIcon : emptyStarIcon}
        </span>
      ))}
    </div>
  );
};

// Component con để hiển thị từng bình luận và các reply của nó (có logic ẩn/hiện)
const CommentDisplayItem = ({
  comment,
  currentUserId,
  currentUserProfile,
  onReplySubmit,
  onEditSubmit,
  onDeleteComment,
  fetchCourseDetails,
  expandedReplies, // Pass down expandedReplies state
  toggleExpandReplies, // Pass down toggle function
}) => {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyContent, setReplyContent] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(comment.content);
  const [editedRating, setEditedRating] = useState(comment.rating || 0);
  const [showActionsMenu, setShowActionsMenu] = useState(false);

  const defaultAvatar = "https://via.placeholder.com/40/d1d7dc/000000?text=U";

  const isCurrentUserComment =
    currentUserId && comment.user && comment.user.id === currentUserId;

  const displayedUser = isCurrentUserComment
    ? currentUserProfile
    : comment.user;

  const displayUserName = displayedUser?.name || "Người dùng ẩn danh";
  const displayUserAvatar = displayedUser?.avatar
    ? `http://localhost:8080/uploads/${displayedUser.avatar}`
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
    toggleExpandReplies(comment.id, true); // Expand replies after submitting a new one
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

    const isTopLevelComment =
      !comment.parentComment || !comment.parentComment.id;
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

  const renderStars = (ratingValue) => {
    if (ratingValue === 0) return null;
    const fullStarIcon = "★";
    const emptyStarIcon = "☆";

    let starsHtml = [];
    let currentRating = ratingValue;

    for (let i = 0; i < 5; i++) {
      if (currentRating >= 1) {
        starsHtml.push(
          <span key={i} className="star full-star">
            {fullStarIcon}
          </span>
        );
        currentRating--;
      } else {
        starsHtml.push(
          <span key={i} className="star empty-star">
            {emptyStarIcon}
          </span>
        );
      }
    }
    return <span className="comment-rating">{starsHtml}</span>;
  };

  const isTopLevelComment = !comment.parentComment || !comment.parentComment.id;
  const canEditOrDelete = isCurrentUserComment;

  const isRepliesExpanded = expandedReplies[comment.id];
  const sortedReplies = comment.replies
    ? [...comment.replies].sort((a, b) => new Date(a.date) - new Date(b.date))
    : [];
  const repliesToDisplay = isRepliesExpanded
    ? sortedReplies
    : sortedReplies.slice(0, COMMENTS_PER_REPLY_SECTION);
  const hasMoreReplies = sortedReplies.length > COMMENTS_PER_REPLY_SECTION;

  return (
    <div
      className={`std-comment-item ${
        !isTopLevelComment ? "std-reply-nested" : ""
      }`}
    >
      <div className="std-comment-header">
        <img
          src={displayUserAvatar}
          alt={displayUserName}
          className="std-comment-avatar"
        />
        <div className="std-comment-info">
          <strong className="std-comment-user">{displayUserName}</strong>
          <span className="std-comment-date">
            {new Date(comment.date).toLocaleString("vi-VN", {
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
          {isTopLevelComment && (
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
      {/* Recursive rendering for replies */}
      {sortedReplies.length > 0 && (
        <div className="std-comment-replies-list">
          {repliesToDisplay.map((reply) => (
            <CommentDisplayItem
              key={reply.id}
              comment={reply}
              currentUserId={currentUserId}
              currentUserProfile={currentUserProfile}
              onReplySubmit={onReplySubmit}
              onEditSubmit={onEditSubmit}
              onDeleteComment={onDeleteComment}
              fetchCourseDetails={fetchCourseDetails}
              expandedReplies={expandedReplies}
              toggleExpandReplies={toggleExpandReplies}
            />
          ))}
          {hasMoreReplies && !isRepliesExpanded && (
            <button
              className="std-show-more-replies-button"
              onClick={() => toggleExpandReplies(comment.id, true)}
            >
              Xem tất cả {sortedReplies.length} reply
            </button>
          )}
          {isRepliesExpanded && (
            <button
              className="std-hide-replies-button"
              onClick={() => toggleExpandReplies(comment.id, false)}
            >
              Thu gọn reply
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
  const [comments, setComments] = useState([]); // State for top-level comments only
  const [newCommentContent, setNewCommentContent] = useState("");
  const [newCommentRating, setNewCommentRating] = useState(0);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [currentUserProfile, setCurrentUserProfile] = useState(null);
  const [hasUserRated, setHasUserRated] = useState(false);
  const [averageRating, setAverageRating] = useState(0);
  const [ratingsCountState, setRatingsCountState] = useState(0); // Renamed to avoid confusion
  const [totalCommentsCount, setTotalCommentsCount] = useState(0); // Total comments including replies
  const [visibleCommentCount, setVisibleCommentCount] =
    useState(COMMENTS_PER_PAGE);
  const [expandedReplies, setExpandedReplies] = useState({}); // { commentId: true/false }

  const blobUrlRef = useRef(null);

  const getFullVideoUrl = useCallback((relativePath) => {
    if (!relativePath) return null;
    if (relativePath.startsWith("blob:") || relativePath.startsWith("http")) {
      return relativePath;
    }
    return `http://localhost:8080${relativePath}`;
  }, []);

  const calculateCommentStats = useCallback((allFetchedComments) => {
    let totalRatingsSum = 0;
    let actualRatingsCount = 0;
    let commentCounter = 0; // Total count of all comments (top-level + replies)

    const traverseComments = (commentList) => {
      commentList.forEach((comment) => {
        commentCounter++;
        // Chỉ tính rating cho comment cấp cao nhất và có rating > 0
        if (!comment.parentComment && comment.rating > 0) {
          totalRatingsSum += comment.rating;
          actualRatingsCount++;
        }
        if (comment.replies && comment.replies.length > 0) {
          traverseComments(comment.replies);
        }
      });
    };

    // Để tính averageRating và ratingsCountState chính xác, chỉ truyền top-level comments
    // và đảm bảo logic lọc đúng
    const topLevelCommentsForStats = allFetchedComments.filter(
      (c) => !c.parentComment
    );
    traverseComments(topLevelCommentsForStats);

    setTotalCommentsCount(commentCounter); // Tổng số bình luận (bao gồm replies)
    setRatingsCountState(actualRatingsCount);
    setAverageRating(
      actualRatingsCount > 0 ? totalRatingsSum / actualRatingsCount : 0
    );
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

      const buildCommentTree = (commentList) => {
        const commentMap = new Map();
        const rootComments = [];

        commentList.forEach((comment) => {
          const normalizedComment = {
            ...comment,
            user: {
              id: comment.user?.id,
              avatar: comment.user?.avatar || null,
              name: comment.user?.name || "Người dùng ẩn danh",
            },
            replies: [],
          };
          commentMap.set(comment.id, normalizedComment);
        });

        commentList.forEach((comment) => {
          const currentComment = commentMap.get(comment.id);
          if (currentComment) {
            if (comment.parentComment && comment.parentComment.id) {
              const parent = commentMap.get(comment.parentComment.id);
              if (parent) {
                parent.replies.push(currentComment);
              } else {
                console.warn(
                  `Orphaned reply: Comment ID ${comment.id} refers to non-existent parent ID ${comment.parentComment.id}. Treating as a root comment.`
                );
                rootComments.push(currentComment);
              }
            } else {
              rootComments.push(currentComment);
            }
          }
        });

        // Sort replies (oldest first)
        rootComments.forEach((comment) => {
          if (comment.replies && comment.replies.length > 0) {
            comment.replies.sort((a, b) => new Date(a.date) - new Date(b.date));
          }
        });

        // Sort top-level comments (newest first for initial display)
        return rootComments.sort((a, b) => new Date(b.date) - new Date(a.date));
      };

      const processedComments = buildCommentTree(rawCommentsFromCourseData);
      setComments(processedComments); // Chỉ set comments cấp cao nhất
      calculateCommentStats(rawCommentsFromCourseData); // Truyền TẤT CẢ comments để tính toán thống kê

      const userHasRatedCourse = processedComments.some(
        (comment) =>
          comment.user?.id === currentUserId &&
          comment.rating > 0 &&
          (!comment.parentComment || !comment.parentComment.id)
      );
      setHasUserRated(userHasRatedCourse);

      setVisibleCommentCount(COMMENTS_PER_PAGE); // Reset visible comments on data fetch
      setExpandedReplies({}); // Reset trạng thái mở rộng replies khi tải dữ liệu mới
    } catch (err) {
      console.error("Lỗi khi tải chi tiết khóa học cho Student:", err);
      if (err.message.includes("401") || err.message.includes("đã hết hạn")) {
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
    selectedLesson,
    calculateCommentStats,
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

  // Function to render stars based on rating, including half-stars for average
  const renderAverageStars = (ratingValue) => {
    if (ratingValue === 0) return null;
    const fullStarIcon = "★";
    const emptyStarIcon = "☆";

    let starsHtml = [];
    let currentRating = ratingValue;

    for (let i = 0; i < 5; i++) {
      if (currentRating >= 1) {
        starsHtml.push(
          <span key={i} className="std-star std-full-star">
            {fullStarIcon}
          </span>
        );
        currentRating--;
      } else if (currentRating > 0 && currentRating < 1) {
        // Half star
        starsHtml.push(
          <span key={i} className="std-star std-half-star">
            {fullStarIcon}
          </span>
        );
        currentRating = 0; // Đã xử lý phần thập phân
      } else {
        starsHtml.push(
          <span key={i} className="std-star std-empty-star">
            {emptyStarIcon}
          </span>
        );
      }
    }
    return (
      <span className="std-average-rating-stars-display">{starsHtml}</span>
    );
  };

  // Hàm để bật/tắt hiển thị tất cả replies cho một comment cụ thể
  // `forceExpand` cho phép bạn buộc mở rộng (ví dụ khi thêm reply mới)
  const toggleExpandReplies = useCallback((commentId, forceExpand = null) => {
    setExpandedReplies((prev) => ({
      ...prev,
      [commentId]: forceExpand !== null ? forceExpand : !prev[commentId],
    }));
  }, []);

  const handleShowMoreComments = () => {
    setVisibleCommentCount((prevCount) => prevCount + COMMENTS_PER_PAGE);
  };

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

  const commentsToDisplay = comments.slice(0, visibleCommentCount);
  const hasMoreComments = comments.length > visibleCommentCount;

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
                  luận ({ratingsCountState} lượt đánh giá)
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

              {comments.length === 0 && totalCommentsCount === 0 ? (
                <div className="std-no-comments-message">
                  <i className="fas fa-comment-dots fa-3x"></i>
                  <p>
                    Chưa có bình luận nào cho khóa học này. Hãy là người đầu
                    tiên!
                  </p>
                </div>
              ) : (
                <div className="std-comment-list">
                  {commentsToDisplay.map((comment) => (
                    <CommentDisplayItem
                      key={comment.id}
                      comment={comment}
                      currentUserId={currentUserId}
                      currentUserProfile={currentUserProfile}
                      onReplySubmit={handleReplyComment}
                      onEditSubmit={handleEditComment}
                      onDeleteComment={handleDeleteComment}
                      fetchCourseDetails={fetchCourseDetails}
                      expandedReplies={expandedReplies}
                      toggleExpandReplies={toggleExpandReplies}
                    />
                  ))}
                  {hasMoreComments && (
                    <button
                      className="std-show-more-comments-button"
                      onClick={handleShowMoreComments}
                    >
                      Hiển thị thêm bình luận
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
