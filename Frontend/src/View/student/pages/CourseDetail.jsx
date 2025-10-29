import React, { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { apiFetch } from "../../../utils/api";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./CourseDetailStudent.css"; // Đảm bảo file CSS này tồn tại
import Swal from "sweetalert2";

const COMMENTS_PER_SECTION = 5;
const REPLIES_PER_SECTION = 3;

// Component StarRatingInput (giữ nguyên)
const StarRatingInput = ({ rating, setRating, disabled = false }) => (
  <div
    className={`student-course-detail-rating-input ${
      disabled ? "disabled" : ""
    }`}
  >
    {[1, 2, 3, 4, 5].map((star) => (
      <i
        key={star}
        className={`fas fa-star ${
          star <= rating
            ? "student-course-detail-star-filled"
            : "student-course-detail-star-empty"
        }`}
        onClick={() => !disabled && setRating(star)}
      ></i>
    ))}
  </div>
);

// Component CommentItem (ĐÃ SỬA ĐỔI)
const CommentItem = ({
  comment,
  currentUserId,
  currentUserProfile,
  onReplySubmit,
  onEditSubmit,
  onDeleteComment,
  fetchCourseDetails,
  expandedRepliesState,
  toggleExpandReplies,
  isReply = false, // Vẫn dùng isReply để kiểm tra cấp độ
}) => {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyContent, setReplyContent] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(comment.content);
  const [editedRating, setEditedRating] = useState(comment.rating || 0);
  const [showActionsMenu, setShowActionsMenu] = useState(false);

  // parentComment sẽ là null/undefined với root comment trong data tree mới
  // Dựa vào prop isReply để xác định đây là reply hay comment gốc
  const isTopLevelComment = !isReply;
  const canReply = isTopLevelComment; // Chỉ cho phép trả lời trên comment gốc để tránh lồng quá sâu

  const defaultAvatar = "https://via.placeholder.com/40/d1d7dc/000000?text=U";
  const isCurrentUserComment =
    currentUserId && comment.user && comment.user.id === currentUserId;

  const displayedUser = isCurrentUserComment
    ? currentUserProfile
    : comment.user;

  const displayUserName = displayedUser?.name || "Người dùng ẩn danh";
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
    toggleExpandReplies(comment.id);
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
    const ratingToSubmit = isTopLevelComment ? editedRating : 0;
    await onEditSubmit(comment.id, editedContent, ratingToSubmit);
    setIsEditing(false);
    fetchCourseDetails();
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

  // Replies đã được cung cấp trong comment object từ API (đã được fetchCourseDetails sắp xếp gốc)
  // Đảm bảo replies cũng được sắp xếp trong CommentItem để handle show more/hide
  const sortedReplies = comment.replies
    ? [...comment.replies].sort((a, b) => new Date(b.date) - new Date(a.date)) // Sắp xếp replies mới nhất lên đầu (như root)
    : [];
  const isExpanded = expandedRepliesState && expandedRepliesState[comment.id];
  const repliesToDisplay = isExpanded
    ? sortedReplies
    : sortedReplies.slice(0, REPLIES_PER_SECTION);
  const hasMoreReplies = sortedReplies.length > REPLIES_PER_SECTION;

  const renderStars = (rating) =>
    rating > 0 ? (
      <span className="student-course-detail-comment-rating">
        {Array.from({ length: 5 }).map((_, i) => (
          <i
            key={i}
            className={`fas fa-star ${
              i < rating
                ? "student-course-detail-star-filled"
                : "student-course-detail-star-empty"
            }`}
          ></i>
        ))}
      </span>
    ) : null;

  return (
    <div
      className={`student-course-detail-comment-item${
        isReply ? " student-course-detail-reply-nested" : ""
      }`}
    >
      <div className="student-course-detail-comment-header">
        {/* Chỉ hiển thị avatar và meta cho comment gốc (isReply=false) */}
        {!isReply && (
          <img
            src={displayUserAvatar}
            alt={displayUserName}
            className="student-course-detail-comment-avatar"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = defaultAvatar;
            }}
          />
        )}
        <div className="student-course-detail-comment-info">
          <strong className="student-course-detail-comment-user">
            {displayUserName}
            {/* THÊM BIỂU TƯỢNG MŨI TÊN TRẢ LỜI CHO REPLIES */}
            {isReply && (
              <i
                className="fas fa-reply fa-flip-horizontal"
                style={{
                  fontSize: "0.8em",
                  marginLeft: "5px",
                  color: "#a435f0",
                }}
              ></i>
            )}
          </strong>
          <span className="student-course-detail-comment-date">
            {new Date(comment.date).toLocaleDateString("vi-VN", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
          {/* Chỉ hiển thị rating nếu là comment gốc và rating > 0 */}
          {isTopLevelComment &&
            comment.rating > 0 &&
            renderStars(comment.rating)}
        </div>
        {isCurrentUserComment && !isEditing && (
          <div className="student-course-detail-comment-actions-menu">
            <button
              className="student-course-detail-menu-toggle-btn"
              onClick={() => setShowActionsMenu(!showActionsMenu)}
            >
              <i className="fas fa-ellipsis-v"></i>
            </button>
            {showActionsMenu && (
              <div className="student-course-detail-actions-dropdown">
                <button
                  className="student-course-detail-action-item"
                  onClick={handleEditClick}
                >
                  <i className="fas fa-edit"></i> Sửa
                </button>
                <button
                  className="student-course-detail-action-item student-course-detail-action-delete"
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
        <div className="student-course-detail-edit-comment-form">
          <textarea
            className="student-course-detail-comment-textarea"
            value={editedContent}
            onChange={(e) => setEditedContent(e.target.value)}
            rows="3"
          ></textarea>
          {isTopLevelComment && (
            <div className="student-course-detail-edit-rating-input">
              <StarRatingInput
                rating={editedRating}
                setRating={setEditedRating}
              />
            </div>
          )}
          <div className="student-course-detail-edit-form-actions">
            <button
              className="student-course-detail-btn-small student-course-detail-btn-primary"
              onClick={handleSaveEdit}
            >
              <i className="fas fa-save"></i> Lưu
            </button>
            <button
              className="student-course-detail-btn-small student-course-detail-btn-secondary"
              onClick={handleCancelEdit}
            >
              <i className="fas fa-times"></i> Hủy
            </button>
          </div>
        </div>
      ) : (
        <p className="student-course-detail-comment-content">
          {comment.content}
        </p>
      )}
      {!isEditing && (
        <div className="student-course-detail-comment-actions-footer">
          {/* Nút trả lời chỉ hiển thị trên comment gốc */}
          {canReply && (
            <button
              className="student-course-detail-btn-reply"
              onClick={() => setShowReplyForm(!showReplyForm)}
            >
              <i className="fas fa-reply"></i> Trả lời
            </button>
          )}
        </div>
      )}
      {showReplyForm && (
        <form
          onSubmit={handleReplySubmit}
          className="student-course-detail-add-reply-form"
        >
          <textarea
            className="student-course-detail-comment-textarea"
            placeholder="Viết câu trả lời của bạn..."
            value={replyContent}
            onChange={(e) => setReplyContent(e.target.value)}
            rows="3"
          ></textarea>
          <div className="student-course-detail-reply-form-actions">
            <button
              type="submit"
              className="student-course-detail-btn-primary student-course-detail-btn-small"
            >
              Gửi trả lời
            </button>
            <button
              type="button"
              className="student-course-detail-btn-secondary student-course-detail-btn-small"
              onClick={() => setShowReplyForm(false)}
            >
              Hủy
            </button>
          </div>
        </form>
      )}
      {/* Container đệ quy cho replies */}
      {sortedReplies.length > 0 && (
        <div className="student-course-detail-comment-replies-container">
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
              expandedRepliesState={expandedRepliesState}
              toggleExpandReplies={toggleExpandReplies}
              isReply={true} // Truyền cờ isReply=true cho các cấp độ trả lời
            />
          ))}
          {hasMoreReplies && !isExpanded && (
            <button
              className="show-more-replies-button"
              onClick={() => toggleExpandReplies(comment.id)}
            >
              Xem tất cả {sortedReplies.length} reply
            </button>
          )}
          {isExpanded && (
            <button
              className="hide-replies-button"
              onClick={() => toggleExpandReplies(comment.id)}
            >
              Thu gọn reply
            </button>
          )}
        </div>
      )}
    </div>
  );
};

// Component StudentCourseDetail (ĐÃ SỬA ĐỔI - CHỈ CẬP NHẬT LOGIC FETCH COMMENT)
export default function StudentCourseDetail() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [, setLoading] = useState(true);
  const [, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [comments, setComments] = useState([]);
  const [newCommentContent, setNewCommentContent] = useState("");
  const [newCommentRating, setNewCommentRating] = useState(0);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [currentUserProfile, setCurrentUserProfile] = useState(null);
  const [hasUserRated, setHasUserRated] = useState(false);
  const [averageRating, setAverageRating] = useState(0);
  const [totalCommentsCount, setTotalCommentsCount] = useState(0);

  const [visibleRootCommentCount, setVisibleRootCommentCount] =
    useState(COMMENTS_PER_SECTION);
  const [expandedReplies, setExpandedReplies] = useState({});

  const blobUrlRef = useRef(null);

  // ... (getFullVideoUrl, getFullFileUrl, fetchCurrentUserProfile giữ nguyên)
  const getFullVideoUrl = useCallback((relativePath) => {
    if (!relativePath) return null;
    if (relativePath.startsWith("blob:") || relativePath.startsWith("http")) {
      return relativePath;
    }
    return `http://localhost:8080${relativePath}`;
  }, []);

  // Hàm lấy URL đầy đủ cho file bài tập
  const getFullFileUrl = useCallback((relativePath) => {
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
    } catch {
      setCurrentUserProfile(null);
    }
  }, []);

  // XÓA HÀM buildCommentTree VÀ THAY THẾ BẰNG LOGIC TRỰC TIẾP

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
      } catch {
        /* empty */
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

      // **********************************************
      // ********* SỬ DỤNG API MỚI (DẠNG CÂY) *********
      // **********************************************
      const commentResponse = await apiFetch(
        `/general/comment/course/${courseId}`, // <--- Dùng API mới
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Lấy danh sách comment gốc từ response (comments array)
      const rootComments = commentResponse.comments || [];

      // Sắp xếp replies trong từng comment gốc và replies của replies (Đệ quy sắp xếp)
      const sortRepliesRecursive = (comment) => {
        if (comment.replies && comment.replies.length > 0) {
          // Sắp xếp replies theo ngày giảm dần (MỚI NHẤT LÊN ĐẦU, như hình bạn cung cấp)
          comment.replies.sort((a, b) => new Date(b.date) - new Date(a.date));
          comment.replies.forEach(sortRepliesRecursive);
        }
      };

      // Root comments đã được backend sắp xếp (date desc), chỉ cần sắp xếp replies
      rootComments.forEach(sortRepliesRecursive);

      setComments(rootComments); // <--- Set comments với dữ liệu dạng cây

      // Tính toán Rating và Count dựa trên dữ liệu dạng cây
      let sumRatings = 0;
      let countRatings = 0;
      let countTopLevelComments = 0;

      rootComments.forEach((comment) => {
        // Comment trong list này mặc định là Top Level Comment
        countTopLevelComments++;
        if (comment.rating > 0) {
          sumRatings += comment.rating;
          countRatings++;
        }
      });

      setAverageRating(countRatings > 0 ? sumRatings / countRatings : 0);
      setTotalCommentsCount(countTopLevelComments);

      // Kiểm tra xem user đã rating khóa học chưa
      const userHasRatedCourse = rootComments.some(
        (comment) => comment.user?.id === currentUserId && comment.rating > 0
      );
      setHasUserRated(userHasRatedCourse);
      // **********************************************
      // ******* KẾT THÚC SỬ DỤNG API MỚI *******
      // **********************************************

      setVisibleRootCommentCount(COMMENTS_PER_SECTION);
      setExpandedReplies({});
    } catch (err) {
      if (
        err.message?.includes("401") ||
        (err.response && err.response.status === 401) ||
        err.message?.includes("đã hết hạn")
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
    selectedLesson,
  ]);

  // ... (useEffect, handleLessonSelection, handleAddComment, handleReplyComment, handleEditComment, handleDeleteComment, renderAverageStars, handleShowMoreRootComments, handleHideRootComments, toggleExpandReplies giữ nguyên)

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
          rating: 0,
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
    }
  };

  const renderAverageStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating - fullStars >= 0.5;

    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        stars.push(
          <i
            key={i}
            className="fas fa-star student-course-detail-star-filled"
          ></i>
        );
      } else if (hasHalfStar && i === fullStars + 1) {
        stars.push(
          <i
            key={i}
            className="fas fa-star-half-alt student-course-detail-star-filled"
          ></i>
        );
      } else {
        stars.push(
          <i
            key={i}
            className="far fa-star student-course-detail-star-empty"
          ></i>
        );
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

  return (
    <div className="student-course-detail-wrapper">
      <header className="student-course-detail-hero-section">
        <div className="student-course-detail-hero-content">
          <h1 className="student-course-detail-hero-title">
            Khám phá tri thức mới mỗi ngày
          </h1>
          <p className="student-course-detail-hero-subtitle">
            Hàng ngàn khóa học chất lượng cao đang chờ đón bạn.
          </p>
          <div className="student-course-detail-search-bar animated-input">
            <input
              type="text"
              placeholder="Tìm kiếm khóa học hoặc giáo viên..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Tìm kiếm khóa học hoặc giáo viên"
            />
            <i className="fas fa-search student-course-detail-search-icon"></i>
          </div>
        </div>
      </header>

      <div className="student-course-detail-container">
        <div className="student-course-detail-lessons-content-grid">
          <div className="student-course-detail-lessons-sidebar">
            <div className="student-course-detail-course-info-card">
              <h3>{course?.name}</h3>
              <p className="student-course-detail-course-sidebar-description">
                {course?.description}
              </p>
              <p className="student-course-detail-course-subtitle">
                <i className="fas fa-chalkboard-teacher"></i> Giáo viên:{" "}
                <strong>{course?.teacherName || "Đang cập nhật"}</strong>
              </p>
            </div>

            <div className="student-course-detail-lesson-list-card">
              <div className="student-course-detail-lesson-list-card-header">
                <h4>
                  <i className="fas fa-list-alt"></i> Danh sách bài học (
                  {lessons.length})
                </h4>
              </div>

              {lessons.length === 0 ? (
                <p className="student-course-detail-no-lessons-message">
                  Chưa có bài học nào trong khóa học này.
                </p>
              ) : (
                <ul className="student-course-detail-lesson-items-nav">
                  {lessons.map((lesson) => (
                    <li
                      key={lesson.id}
                      className={`student-course-detail-lesson-item-nav ${
                        selectedLesson && selectedLesson.id === lesson.id
                          ? "active"
                          : ""
                      }`}
                      onClick={() => handleLessonSelection(lesson)}
                    >
                      <span
                        className="student-course-detail-lesson-title-clickable"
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

          <div className="student-course-detail-lessons-main-content">
            <div className="student-course-detail-video-player-section">
              {selectedLesson ? (
                <>
                  <h2>{selectedLesson.title}</h2>
                  {selectedLesson.videoUrl ? (
                    <div className="student-course-detail-video-wrapper">
                      <video
                        controls
                        className="student-course-detail-lesson-video"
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
                    <div className="student-course-detail-no-video-message">
                      <p>Bài học này chưa có video.</p>
                      <img
                        src="https://via.placeholder.com/600x350/e0e0e0/ffffff?text=No+Video+Available"
                        alt="No video"
                        aria-label="No video available"
                      />
                    </div>
                  )}

                  {/* HIỂN THỊ BÀI TẬP CỦA BÀI HỌC */}
                  <div className="lesson-assignments-section">
                    <h4>Bài tập đính kèm</h4>
                    {selectedLesson.assignments &&
                    selectedLesson.assignments.length > 0 ? (
                      <ul className="assignment-list">
                        {selectedLesson.assignments.map((assignment) => {
                          const fileUrl = getFullFileUrl(assignment.fileUrl);
                          const fileName = assignment.fileName;
                          const fileExt = fileName
                            .split(".")
                            .pop()
                            .toLowerCase();

                          const isPdf = fileExt === "pdf";
                          const isImage = [
                            "jpg",
                            "jpeg",
                            "png",
                            "gif",
                            "webp",
                            "bmp",
                          ].includes(fileExt);

                          return (
                            <li key={assignment.id} className="assignment-item">
                              <div className="assignment-file-info">
                                <span className="assignment-file-name">
                                  {fileName}
                                </span>
                                <a
                                  href={fileUrl}
                                  download={fileName}
                                  className="download-assignment-btn"
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  Tải về
                                </a>
                                {(isPdf || isImage) && (
                                  <button
                                    className="preview-assignment-btn"
                                    onClick={() => {
                                      window.open(
                                        fileUrl,
                                        "_blank",
                                        "noopener,noreferrer"
                                      );
                                    }}
                                  >
                                    Xem trước
                                  </button>
                                )}
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="no-assignments-message">
                        Chưa có bài tập đính kèm cho bài học này.
                      </p>
                    )}
                  </div>
                  {/* KẾT THÚC: HIỂN THỊ BÀI TẬP */}
                </>
              ) : (
                <div className="student-course-detail-no-lesson-selected">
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

            <div className="student-course-detail-comments-section">
              <h2 className="student-course-detail-section-title">
                <i className="fas fa-comments"></i> Bình luận & Đánh giá
              </h2>

              <div className="student-course-detail-course-rating-summary">
                <div className="student-course-detail-average-rating-display">
                  <span className="student-course-detail-rating-value">
                    {averageRating.toFixed(1)}{" "}
                  </span>
                  <span className="student-course-detail-rating-stars">
                    {renderAverageStars(averageRating)}
                  </span>
                </div>
                <div className="student-course-detail-total-comments-display">
                  <i className="fas fa-comment"></i> {totalCommentsCount} Bình
                  luận
                </div>
              </div>

              <div className="student-course-detail-add-comment-form">
                <h4 className="student-course-detail-add-comment-title">
                  Thêm bình luận của bạn
                </h4>
                <textarea
                  className="student-course-detail-comment-textarea"
                  placeholder="Viết bình luận của bạn về khóa học..."
                  value={newCommentContent}
                  onChange={(e) => setNewCommentContent(e.target.value)}
                ></textarea>
                <div className="student-course-detail-comment-form-footer">
                  {hasUserRated ? (
                    <span className="student-course-detail-rated-message">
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
                    className="student-course-detail-btn-primary"
                    onClick={handleAddComment}
                  >
                    Gửi bình luận
                  </button>
                </div>
              </div>

              {comments.length > 0 ? (
                <div className="student-course-detail-comment-list">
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
                      expandedRepliesState={expandedReplies}
                      toggleExpandReplies={toggleExpandReplies}
                      isReply={false} // Đây là root comment
                    />
                  ))}

                  {hasMoreRootComments && (
                    <button
                      className="student-course-detail-show-more-comments-button"
                      onClick={handleShowMoreRootComments}
                    >
                      Xem thêm bình luận
                    </button>
                  )}
                  {!hasMoreRootComments &&
                    comments.length > COMMENTS_PER_SECTION && (
                      <button
                        className="student-course-detail-hide-comments-button"
                        onClick={handleHideRootComments}
                      >
                        Thu gọn bình luận
                      </button>
                    )}
                </div>
              ) : (
                <div className="student-course-detail-no-comments-message">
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
