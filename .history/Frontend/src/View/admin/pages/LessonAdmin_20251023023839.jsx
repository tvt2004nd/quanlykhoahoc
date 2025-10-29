import React, { useEffect, useState, useCallback, useRef } from "react";
import { useParams } from "react-router-dom";
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2";
import "./LessonAdmin.css"; // Ensure this CSS file is correctly updated with new class names

const LessonAdmin = () => {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [comments, setComments] = useState([]); // State for comments (top-level only)
  // Removed allCommentsFlat as it's not strictly needed if we calculate stats from the filtered top-level comments
  const [totalCommentsCount, setTotalCommentsCount] = useState(0);
  const [averageRating, setAverageRating] = useState(0);
  const [ratingsCountState, setRatingsCountState] = useState(0); // New state for ratingsCount
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const blobUrlRef = useRef(null);

  const getFullVideoUrl = useCallback((relativePath) => {
    if (!relativePath) return null;
    if (relativePath.startsWith("blob:") || relativePath.startsWith("http")) {
      return relativePath;
    }
    return `http://localhost:8080${relativePath}`;
  }, []);

  const calculateCommentStats = useCallback((allFetchedComments) => {
    let totalRatings = 0;
    let actualRatingsCount = 0; // Use a distinct name for clarity
    let commentCounter = 0; // To count all comments, including replies

    // Recursive function to count comments and calculate ratings
    const traverseComments = (commentList) => {
      commentList.forEach((comment) => {
        commentCounter++; // Count this comment
        // Only consider ratings for top-level comments for the average course rating
        // Also, ratings for replies are explicitly set to 0 in your backend
        if (!comment.parentComment && comment.rating > 0) {
          totalRatings += comment.rating;
          actualRatingsCount++; // Only count if it's a top-level comment with a rating
        }
        if (comment.replies && comment.replies.length > 0) {
          traverseComments(comment.replies); // Recurse for replies
        }
      });
    };

    // Start traversal from top-level comments to build the tree and count everything
    const topLevelOnlyForTraversal = allFetchedComments.filter(
      (c) => !c.parentComment
    );
    traverseComments(topLevelOnlyForTraversal);

    setTotalCommentsCount(commentCounter);
    setRatingsCountState(actualRatingsCount); // Update the new state variable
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

      const commentsData = await apiFetch(
        `/general/comment/course/${courseId}`
      );

      // Filter for top-level comments only (parentComment is null or undefined)
      // These are the comments that will be directly displayed in the list.
      const topLevelComments = commentsData
        .filter((comment) => !comment.parentComment)
        .sort((a, b) => new Date(b.date) - new Date(a.date)); // Sort newest first

      setComments(topLevelComments);
      calculateCommentStats(commentsData); // Pass ALL comments for calculation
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
  }, [courseId, calculateCommentStats]); // Add calculateCommentStats to dependencies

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
    const fullStar = "⭐";
    const halfStar = "⭐️"; // Or use a different unicode/icon for half-star
    const emptyStar = "☆"; // Or use a different unicode/icon for empty star

    let stars = "";
    if (isAverage) {
      const fullStars = Math.floor(ratingValue);
      const hasHalfStar = ratingValue - fullStars >= 0.5;
      const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

      for (let i = 0; i < fullStars; i++) stars += fullStar;
      if (hasHalfStar) stars += halfStar;
      for (let i = 0; i < emptyStars; i++) stars += emptyStar;
    } else {
      // For individual comment ratings (always whole numbers)
      for (let i = 0; i < ratingValue; i++) {
        stars += fullStar;
      }
    }
    return <span className="comment-rating">{stars}</span>;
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
          {/* Only show rating for top-level comments that have a rating */}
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
            {/* Sort replies by date for display, newest first */}
            {renderComments(
              comment.replies.sort(
                (a, b) => new Date(b.date) - new Date(a.date)
              )
            )}
          </div>
        )}
      </div>
    ));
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
    <div className="lessons-container admin-view">
      <div className="lessons-header">
        <h1>
          Xem bài học khóa học:{" "}
          <span className="course-title-highlight">{course.name}</span> (Admin)
        </h1>
      </div>

      <div className="lessons-content-grid">
        {/* Left Panel: Course Info and Lesson List */}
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

        {/* Right Panel: Video Player and Comments (Read-only) */}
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
                {renderStars(averageRating, true)}({ratingsCountState} lượt đánh
                giá)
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
              {comments.length === 0 && totalCommentsCount === 0 ? ( // Check both for empty list or no comments at all
                <p className="no-comments-message">
                  Chưa có bình luận nào cho khóa học này.
                </p>
              ) : (
                renderComments(comments)
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LessonAdmin;
