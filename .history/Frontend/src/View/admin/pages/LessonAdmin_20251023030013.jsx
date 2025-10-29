import React, { useEffect, useState, useCallback, useRef } from "react";
import { useParams } from "react-router-dom";
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2";
import "./LessonAdmin.css";

const COMMENTS_PER_PAGE = 5; // Số lượng bình luận cấp cao nhất hiển thị ban đầu

const LessonAdmin = () => {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [comments, setComments] = useState([]); // State for all comments, including nested replies
  const [totalCommentsCount, setTotalCommentsCount] = useState(0);
  const [averageRating, setAverageRating] = useState(0);
  const [ratingsCountState, setRatingsCountState] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [visibleCommentCount, setVisibleCommentCount] =
    useState(COMMENTS_PER_PAGE); // State cho "Hiển thị thêm"

  const blobUrlRef = useRef(null);

  const getFullVideoUrl = useCallback((relativePath) => {
    if (!relativePath) return null;
    if (relativePath.startsWith("blob:") || relativePath.startsWith("http")) {
      return relativePath;
    }
    return `http://localhost:8080${relativePath}`;
  }, []);

  // Function to build a nested comment structure
  const buildNestedComments = useCallback((allFlatComments) => {
    const commentMap = new Map();
    const rootComments = [];

    // First pass: put all comments into a map and initialize replies array
    allFlatComments.forEach((comment) => {
      comment.replies = []; // Ensure replies array exists
      commentMap.set(comment.id, comment);
    });

    // Second pass: build the hierarchy
    allFlatComments.forEach((comment) => {
      if (comment.parentComment) {
        const parent = commentMap.get(comment.parentComment.id);
        if (parent) {
          parent.replies.push(comment);
        }
      } else {
        rootComments.push(comment);
      }
    });

    // Sort replies by date (oldest first for replies, newest first for root)
    rootComments.forEach((comment) => {
      comment.replies.sort((a, b) => new Date(a.date) - new Date(b.date));
    });

    return rootComments.sort((a, b) => new Date(b.date) - new Date(a.date)); // Sort root comments by newest first
  }, []);

  const calculateCommentStats = useCallback((nestedComments) => {
    let totalRatings = 0;
    let actualRatingsCount = 0;
    let commentCounter = 0;

    const traverseForStats = (commentList) => {
      commentList.forEach((comment) => {
        commentCounter++;
        // Only count ratings from root comments
        if (!comment.parentComment && comment.rating > 0) {
          totalRatings += comment.rating;
          actualRatingsCount++;
        }
        if (comment.replies && comment.replies.length > 0) {
          traverseForStats(comment.replies);
        }
      });
    };

    traverseForStats(nestedComments);

    setTotalCommentsCount(commentCounter);
    setRatingsCountState(actualRatingsCount);
    setAverageRating(
      actualRatingsCount > 0 ? totalRatings / actualRatingsCount : 0
    );
  }, []);

  const fetchCourseData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const courseData = await apiFetch(`/admin/course/${courseId}`);
      setCourse(courseData);

      const lessonsData = await apiFetch(`/admin/course/${courseId}/lessons`);
      setLessons(lessonsData);

      // Fetch all comments (root and replies)
      // Your backend currently returns only root comments from /general/comment/course/{courseId}
      // and replies from /general/comment/replies/{commentId}.
      // To get all comments in one go and build the hierarchy on the frontend,
      // you might need a new API endpoint on the backend that returns all comments
      // for a course (both root and nested replies in a flat list)
      // or make multiple calls.
      // For now, let's assume the current /general/comment/course/{courseId} returns all comments flat,
      // and we build the hierarchy. If it only returns root, we'll need to adjust.

      // Assuming /general/comment/course/{courseId} now returns ALL comments for a course,
      // but without the explicit nested 'replies' field populated directly from JPA/Hibernate.
      // We will reconstruct the nesting.
      const flatCommentsData = await apiFetch(
        `/general/comment/course/${courseId}`
      );

      // Since your `getRootCommentsForCourse` service method specifically fetches `findByCourseAndParentCommentIsNull`,
      // it means it only gets root comments. To get replies, we'd need to iterate
      // through each root comment and fetch its replies using `/general/comment/replies/{commentId}`.
      // This can lead to N+1 problem.

      // *** Refactored approach for fetching comments and replies: ***
      // 1. Fetch all root comments.
      // 2. For each root comment, fetch its replies.
      // 3. Recursively fetch replies for replies (if your backend supported arbitrary nesting).
      //    Given your current backend, replies only go one level deep (parent_comment_id refers to a root comment).

      const fetchedRootComments = await apiFetch(
        `/general/comment/course/${courseId}`
      );

      const allComments = [];
      for (const rootComment of fetchedRootComments) {
        allComments.push(rootComment);
        const replies = await apiFetch(
          `/general/comment/replies/${rootComment.id}`
        );
        rootComment.replies = replies; // Manually assign replies to the root comment
        allComments.push(...replies); // Also add replies to the flat list for comprehensive stats if needed
      }

      const nestedComments = buildNestedComments(allComments);
      setComments(nestedComments); // This will hold the root comments with their nested replies
      calculateCommentStats(nestedComments); // Pass the nested structure for accurate stats
      setVisibleCommentCount(COMMENTS_PER_PAGE); // Reset visible comments on data fetch
    } catch (err) {
      console.error(
        "Lỗi khi tải dữ liệu khóa học, bài học hoặc bình luận cho Admin:",
        err
      );
      setError(
        err.message || "Không thể tải dữ liệu khóa học, bài học hoặc bình luận."
      );
      Swal.fire({
        title: "Lỗi!",
        text:
          err.message ||
          "Không thể tải dữ liệu khóa học, bài học hoặc bình luận.",
        icon: "error",
        confirmButtonColor: "#e63757",
      });
    } finally {
      setLoading(false);
    }
  }, [courseId, calculateCommentStats, buildNestedComments]); // Added buildNestedComments to dependencies

  useEffect(() => {
    if (courseId) {
      fetchCourseData();
    }
    return () => {
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }
    };
  }, [courseId, fetchCourseData]);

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

  const handleLessonSelection = (lesson) => {
    setSelectedLesson(lesson);
  };

  // Function to render stars based on rating, including half-stars for average
  const renderStars = (ratingValue, isAverage = false) => {
    if (ratingValue === 0) return null;
    const fullStar = "⭐"; // Solid star
    const halfStar = "🌟"; // Half-solid star (or you can use an icon font like FontAwesome)
    const emptyStar = "☆"; // Empty star

    let starsHtml = [];
    let currentRating = ratingValue;

    for (let i = 0; i < 5; i++) {
      if (currentRating >= 1) {
        starsHtml.push(
          <span key={i} className="star full-star">
            {fullStar}
          </span>
        );
        currentRating--;
      } else if (currentRating >= 0.5 && isAverage) {
        // Only show half-star for average
        starsHtml.push(
          <span key={i} className="star half-star">
            {halfStar}
          </span>
        );
        currentRating = 0; // Reset after adding half star
      } else {
        starsHtml.push(
          <span key={i} className="star empty-star">
            {emptyStar}
          </span>
        );
      }
    }
    return <span className="comment-rating">{starsHtml}</span>;
  };

  // Recursive function to render comments and their replies
  const renderComments = (commentList) => {
    return commentList.map((comment) => (
      <div
        key={comment.id}
        className={`comment-item ${
          comment.parentComment ? "comment-reply" : ""
        }`}
      >
        <p>
          <strong>
            {comment.user ? comment.user.name : "Người dùng ẩn danh"}:
          </strong>{" "}
          {comment.content}
          {!comment.parentComment &&
            comment.rating > 0 &&
            renderStars(comment.rating)}{" "}
        </p>
        <span className="comment-date">
          {new Date(comment.date).toLocaleString("vi-VN", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
        {comment.replies && comment.replies.length > 0 && (
          <div className="comment-replies-list">
            {renderComments(
              comment.replies.sort(
                (a, b) => new Date(a.date) - new Date(b.date) // Sort replies by oldest first
              )
            )}
          </div>
        )}
      </div>
    ));
  };

  const handleShowMoreComments = () => {
    setVisibleCommentCount((prevCount) => prevCount + COMMENTS_PER_PAGE);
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

  const commentsToDisplay = comments.slice(0, visibleCommentCount);
  const hasMoreComments = comments.length > visibleCommentCount;

  return (
    <div className="lessons-container admin-view">
      <div className="lessons-header">
        <h1>
          Xem bài học khóa học:{" "}
          <span className="course-title-highlight">{course.name}</span> (Admin)
        </h1>
      </div>

      <div className="lessons-content-grid">
        <div className="lessons-sidebar">
          <div className="course-info-card">
            <h3>{course.name}</h3>
            <p className="course-sidebar-description">{course.description}</p>
          </div>

          <div className="lesson-list-card">
            <div className="lesson-list-card-header">
              <h4>Danh sách bài học</h4>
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
                    onClick={() => handleLessonSelection(lesson)}
                  >
                    <span
                      className="lesson-title-clickable"
                      title={lesson.title}
                    >
                      {lesson.title}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="lessons-main-content">
          <div className="video-player-section">
            {selectedLesson ? (
              <>
                <h2>{selectedLesson.title}</h2>
                {selectedLesson.videoUrl ? (
                  <div className="video-wrapper">
                    <video
                      controls
                      className="lesson-video"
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
            <h3>Bình luận & Đánh giá</h3>
            <div className="comment-summary">
              <p>
                Tổng số bình luận: <strong>{totalCommentsCount}</strong>
              </p>
              <p>
                Đánh giá trung bình:
                <strong>{averageRating.toFixed(1)}</strong>{" "}
                {renderStars(averageRating, true)} ({ratingsCountState} lượt
                đánh giá)
              </p>
            </div>

            <div className="comment-input disabled-input">
              <textarea
                placeholder="Chức năng bình luận không khả dụng cho Admin"
                disabled
              ></textarea>
              <button disabled>Gửi bình luận</button>
            </div>
            <div className="comment-list">
              {comments.length === 0 && totalCommentsCount === 0 ? (
                <p className="no-comments-message">
                  Chưa có bình luận nào cho khóa học này.
                </p>
              ) : (
                <>
                  {renderComments(commentsToDisplay)}
                  {hasMoreComments && (
                    <button
                      className="show-more-comments-button"
                      onClick={handleShowMoreComments}
                    >
                      Hiển thị thêm bình luận
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LessonAdmin;
