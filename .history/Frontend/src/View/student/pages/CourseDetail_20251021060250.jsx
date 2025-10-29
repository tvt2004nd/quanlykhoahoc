import React, { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { apiFetch } from "../../../utils/api";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./CourseDetailStudent.css"; // Đảm bảo import CSS
import Swal from "sweetalert2";

// Star rating component for new comment input and editing
const StarRatingInput = ({ rating, setRating, disabled = false }) => {
  return (
    <div className={`student-rating-input ${disabled ? "disabled" : ""}`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <i
          key={star}
          className={`fas fa-star ${
            star <= rating ? "student-star-filled" : "student-star-empty"
          }`}
          onClick={() => !disabled && setRating(star)}
        ></i>
      ))}
    </div>
  );
};

// Helper component for displaying individual comments and their replies
const CommentItem = ({
  comment,
  currentUserId,
  currentUserProfile, // NEW PROP: current user's full profile
  onReplySubmit,
  onEditSubmit,
  onDeleteComment,
  fetchCourseDetails, // Passed to re-fetch after edit/delete
}) => {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyContent, setReplyContent] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(comment.content);
  const [editedRating, setEditedRating] = useState(comment.rating || 0); // Initialize with existing rating
  const [showActionsMenu, setShowActionsMenu] = useState(false); // For ellipsis menu

  // Fallback for avatar, consider using a local image if via.placeholder.com is an issue
  const defaultAvatar = "https://via.placeholder.com/40/d1d7dc/000000?text=U";

  // Determine which user info to display
  const isCurrentUserComment =
    currentUserId && comment.user && comment.user.id === currentUserId;
  // Use `currentUserProfile` for the current user's comment, otherwise use `comment.user`
  // This ensures the current user's avatar/name updates instantly if their profile changes
  const displayedUser = isCurrentUserComment
    ? currentUserProfile
    : comment.user;

  // Fallback for user info if not available
  const displayUserName = displayedUser?.name || "Người dùng ẩn danh";
  const displayUserAvatar = displayedUser?.avatar || defaultAvatar;

  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (replyContent.trim() === "") {
      Swal.fire("Lỗi", "Nội dung bình luận không được để trống.", "error");
      return;
    }
    await onReplySubmit(comment.id, replyContent);
    setReplyContent("");
    setShowReplyForm(false);
  };

  const handleEditClick = () => {
    setIsEditing(true);
    setEditedContent(comment.content); // Pre-fill with current content
    setEditedRating(comment.rating || 0); // Pre-fill with current rating
    setShowActionsMenu(false); // Close menu when starting edit
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditedContent(comment.content); // Revert content
    setEditedRating(comment.rating || 0); // Revert rating
  };

  const handleSaveEdit = async () => {
    if (editedContent.trim() === "") {
      Swal.fire("Lỗi", "Nội dung bình luận không được để trống.", "error");
      return;
    }

    // Determines if a comment is a top-level comment based on its parentComment property
    // `parentComment` is null for top-level comments, or an object if it's a reply
    const isTopLevelComment =
      comment.parentComment === null ||
      (typeof comment.parentComment === "object" && !comment.parentComment.id);

    // Only pass rating if it's a top-level comment.
    // Replies don't have ratings in your backend model, so send null or 0.
    const ratingToSubmit = isTopLevelComment ? editedRating : 0; // Send 0 for replies, or null if backend expects it.

    await onEditSubmit(comment.id, editedContent, ratingToSubmit);
    setIsEditing(false);
    // After successful edit, re-fetch course details to update UI, including average rating
    fetchCourseDetails();
  };

  const handleDeleteClick = async () => {
    setShowActionsMenu(false); // Close menu before showing Swal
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
        await onDeleteComment(comment.id); // Call the passed down delete function
        fetchCourseDetails(); // Re-fetch comments after deletion to update UI
      }
    });
  };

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

  // Determines if the current user can edit or delete this comment
  const canEditOrDelete = isCurrentUserComment;

  return (
    <div className="student-comment-item">
      <div className="student-comment-header">
        <img
          src={displayUserAvatar}
          alt={displayUserName}
          className="student-comment-avatar"
        />
        <div className="student-comment-info">
          <strong className="student-comment-user">{displayUserName}</strong>
          <span className="student-comment-date">
            {new Date(comment.date).toLocaleDateString("vi-VN")}
          </span>
          {isTopLevelComment &&
            comment.rating > 0 && ( // Only display rating for top-level comments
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
          {isTopLevelComment && ( // Only show rating input for top-level comments being edited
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

      {/* NEW: Allow replying to any comment (top-level or reply) as long as not editing */}
      {!isEditing && (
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
              currentUserProfile={currentUserProfile} // Pass down currentUserProfile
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
  const [currentUserProfile, setCurrentUserProfile] = useState(null); // NEW STATE FOR CURRENT USER PROFILE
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

  // NEW: Function to fetch current user's profile
  const fetchCurrentUserProfile = useCallback(async (token) => {
    try {
      const profile = await apiFetch(`/student/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      // IMPORTANT: Adjust property names to match your current user profile JSON
      // Assuming /student/me returns { id, fullName, avatar, ... }
      setCurrentUserProfile({
        id: profile.id,
        name: profile.fullName || profile.name, // Use 'fullName' if available, otherwise 'name'
        avatar: profile.avatar || profile.avatarUrl, // Use 'avatar' if available, otherwise 'avatarUrl'
      });
      if (profile && profile.id) {
        setCurrentUserId(profile.id);
      }
    } catch (err) {
      console.error("Lỗi khi tải thông tin người dùng hiện tại:", err);
      setCurrentUserProfile(null); // Clear profile on error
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
      } catch (decodeError) {
        console.warn(
          "Could not decode JWT token to get current user ID:",
          decodeError
        );
      }

      await fetchCurrentUserProfile(token); // Fetch current user's full profile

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

      // Fetch comments (backend now returns all comments for a course)
      const rawCommentsFromCourseData = await apiFetch(
        `/general/comment/course/${courseId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      console.log(
        "Fetched raw comments from courseData:",
        rawCommentsFromCourseData
      );

      const buildCommentTree = (commentList) => {
        const commentMap = new Map();
        const rootComments = [];

        // First pass: populate map and initialize replies array
        commentList.forEach((comment) => {
          // Ensure user object is present and has necessary fields
          commentMap.set(comment.id, {
            ...comment,
            user: {
              id: comment.user?.id,
              avatar: comment.user?.avatar,
              name: comment.user?.name,
              email: comment.user?.email, // Keep relevant user info if available
              phone: comment.user?.phone,
              birthday: comment.user?.birthday,
              // Add other user fields you expect/need for display
            },
            replies: [],
          });
        });

        // Second pass: build the tree structure
        commentList.forEach((comment) => {
          const currentComment = commentMap.get(comment.id);
          if (currentComment) {
            // A comment is a top-level comment if parentComment is null or an object without an ID
            if (
              comment.parentComment === null ||
              (typeof comment.parentComment === "object" &&
                !comment.parentComment.id)
            ) {
              rootComments.push(currentComment);
            } else if (comment.parentComment && comment.parentComment.id) {
              // It's a reply, find its parent
              const parent = commentMap.get(comment.parentComment.id);
              if (parent) {
                parent.replies.push(currentComment);
              } else {
                // Handle orphaned replies: if parent not found, treat as root.
                // This can happen if a parent comment was deleted but its reply was not.
                console.warn(
                  `Orphaned reply: Comment ID ${comment.id} refers to non-existent parent ID ${comment.parentComment.id}. It will be treated as a root comment.`
                );
                rootComments.push(currentComment);
              }
            } else {
              // Fallback for unexpected parentComment structures
              console.warn(
                `Unexpected parentComment structure for Comment ID ${comment.id}. Treating as root comment.`,
                comment.parentComment
              );
              rootComments.push(currentComment);
            }
          }
        });

        // Sort replies for each comment and then sort root comments
        rootComments.forEach((comment) => {
          if (comment.replies && comment.replies.length > 0) {
            comment.replies.sort((a, b) => new Date(a.date) - new Date(b.date));
          }
        });

        return rootComments.sort((a, b) => new Date(a.date) - new Date(b.date));
      };

      const processedComments = buildCommentTree(rawCommentsFromCourseData);
      console.log(
        "Processed comments (tree) from courseData:",
        processedComments
      );
      setComments(processedComments);

      let sumRatings = 0;
      let countRatings = 0;
      let countTopLevelComments = 0;

      // Iterate through top-level comments for average rating and count
      processedComments.forEach((comment) => {
        countTopLevelComments++; // Only counting top-level comments for the total count displayed
        if (comment.rating > 0) {
          sumRatings += comment.rating;
          countRatings++;
        }
      });

      setAverageRating(countRatings > 0 ? sumRatings / countRatings : 0);
      setTotalCommentsCount(countTopLevelComments);

      // Check if current user has already rated the course (only for top-level comments)
      const userIdentifier = currentUserId || userIdFromToken;
      const userHasRated = processedComments.some(
        (comment) => comment.user?.id === userIdentifier && comment.rating > 0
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
  }, [courseId, navigate, fetchCurrentUserProfile, currentUserId]); // Depend on currentUserId as well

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
      const response = await apiFetch(
        `/general/create/comment/course/${courseId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            // apiFetch now handles Content-Type when body is an object
          },
          body: {
            // Pass as an object
            content: newCommentContent,
            rating: newCommentRating,
          },
        }
      );

      // Check if response indicates success. Your backend returns a string.
      if (
        (response &&
          typeof response === "string" &&
          response.includes("Thành công")) ||
        (Object.keys(response).length === 0 && response.status === undefined) // Check for empty object on success if apiFetch parsed it as such
      ) {
        Swal.fire("Thành công", "Bình luận của bạn đã được gửi.", "success"); // Đổi icon thành "success"
        setNewCommentContent("");
        setNewCommentRating(0);
        fetchCourseDetails(); // Re-fetch all comments to update the list and recalculate ratings
      } else {
        console.error(
          "Unexpected successful response for add comment:",
          response
        );
        throw new Error(
          (response && response.message) ||
            JSON.stringify(response) ||
            "Phản hồi không hợp lệ từ máy chủ."
        );
      }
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
      const response = await apiFetch(
        `/general/reply/comment/${parentCommentId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            // apiFetch now handles Content-Type when body is an object
          },
          body: {
            // Pass as an object
            content: replyContent,
            rating: 0, // Replies should not have a rating
          },
        }
      );

      // Check if response indicates success. Your backend returns a string.
      if (
        (response &&
          typeof response === "string" &&
          response.includes("Thành công")) ||
        (Object.keys(response).length === 0 && response.status === undefined)
      ) {
        Swal.fire("Thành công", "Trả lời của bạn đã được gửi.", "success"); // Đổi icon thành "success"
        fetchCourseDetails(); // Re-fetch all comments to update the list
      } else {
        console.error(
          "Unexpected successful response for reply comment:",
          response
        );
        throw new Error(
          (response && response.message) ||
            JSON.stringify(response) ||
            "Phản hồi không hợp lệ từ máy chủ."
        );
      }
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
      const params = new URLSearchParams();
      params.append("content", content);
      if (rating !== null && rating !== undefined) {
        params.append("rating", rating);
      }

      // Backend expects @RequestParam, so send as query parameters.
      // The `apiFetch` utility expects a `body` for POST/PUT/undefined methods to set
      // `Content-Type: application/json`.
      // Since we are sending query params and NO body, we need to explicitly
      // tell `apiFetch` NOT to set `Content-Type: application/json`.
      // The simplest way to do this without modifying apiFetch itself too much
      // is to set `body: null` and ensure 'Content-Type' is not forced.
      // However, apiFetch's current logic `if (!isFormData && typeof options.body === "object" ...)`
      // will NOT apply its JSON logic if `options.body` is `null`.
      // So, `body: null` should work as intended.
      const response = await apiFetch(
        `/general/edit/comment/${commentId}?${params.toString()}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            // Explicitly set Content-Type to undefined or 'text/plain' if backend
            // is strict and doesn't like an empty body with no Content-Type
            // But usually, an empty body means no Content-Type is needed.
            // Let's rely on apiFetch NOT adding it if body is null.
          },
          body: null, // No body is sent for @RequestParam on backend
        }
      );

      // Backend returns string "Chỉnh sửa bình luận thành công!"
      // apiFetch will return an empty object if the response is not JSON.
      if (
        response === null || // For 200 OK with no content
        (typeof response === "string" && response.includes("Thành công")) ||
        (Object.keys(response).length === 0 && response.status === undefined)
      ) {
        Swal.fire("Thành công", "Chỉnh sửa bình luận thành công!", "success"); // Đổi icon thành "success"
        // fetchCourseDetails() is called by CommentItem after successful edit
      } else {
        console.error(
          "Unexpected successful response for edit comment:",
          response
        );
        throw new Error(
          (response && response.message) ||
            JSON.stringify(response) ||
            "Phản hồi không hợp lệ từ máy chủ."
        );
      }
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
      const response = await apiFetch(`/general/delete/comment/${commentId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // Original apiFetch returns {} for non-JSON or success.
      // We check for empty object or a specific string if it somehow gets through.
      if (
        response === null || // For 200 OK with no content
        (typeof response === "string" && response.includes("Thành công")) ||
        (Object.keys(response).length === 0 && response.status === undefined)
      ) {
        Swal.fire("Đã xóa!", "Bình luận đã được xóa.", "success"); // Đổi icon thành "success"
        // fetchCourseDetails() is called by CommentItem after deletion
      } else {
        console.error(
          "Unexpected successful response for delete comment:",
          response
        );
        throw new Error(
          (response && response.message) ||
            JSON.stringify(response) ||
            "Phản hồi không hợp lệ từ máy chủ."
        );
      }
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

              {comments.length > 0 ? (
                <div className="student-comment-list">
                  {comments.map((comment) => (
                    <CommentItem
                      key={comment.id}
                      comment={comment}
                      currentUserId={currentUserId}
                      currentUserProfile={currentUserProfile} // Pass currentUserProfile down
                      onReplySubmit={handleReplyComment}
                      onEditSubmit={handleEditComment}
                      onDeleteComment={handleDeleteComment}
                      fetchCourseDetails={fetchCourseDetails} // Pass the re-fetch function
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
