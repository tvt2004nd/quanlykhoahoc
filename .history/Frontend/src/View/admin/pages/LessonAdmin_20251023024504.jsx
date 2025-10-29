import React, { useEffect, useState, useCallback, useRef } from "react";
import { useParams } from "react-router-dom";
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2";
import "./LessonAdmin.css";
// import '@fortawesome/fontawesome-free/css/all.min.css'; // <- Cần uncomment dòng này nếu dùng Font Awesome

const COMMENTS_PER_PAGE = 5; // Số lượng bình luận cấp cao nhất hiển thị ban đầu

const LessonAdmin = () => {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [comments, setComments] = useState([]); // State for top-level comments with nested replies
  const [allCommentsForStats, setAllCommentsForStats] = useState([]); // All comments (flat) for stats calculation
  const [totalCommentsCount, setTotalCommentsCount] = useState(0);
  const [averageRating, setAverageRating] = useState(0);
  const [ratingsCountState, setRatingsCountState] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [visibleCommentCount, setVisibleCommentCount] =
    useState(COMMENTS_PER_PAGE);

  const blobUrlRef = useRef(null);

  const getFullVideoUrl = useCallback((relativePath) => {
    if (!relativePath) return null;
    if (relativePath.startsWith("blob:") || relativePath.startsWith("http")) {
      return relativePath;
    }
    return `http://localhost:8080${relativePath}`;
  }, []);

  // Hàm mới để xây dựng cấu trúc cây bình luận
  const buildCommentTree = useCallback((commentsFlat) => {
    const commentMap = new Map();
    const topLevelComments = [];

    // Gán id cho mỗi comment và khởi tạo mảng replies rỗng
    commentsFlat.forEach((comment) => {
      comment.replies = [];
      commentMap.set(comment.id, comment);
    });

    // Xây dựng cây: nếu có parent, thêm vào replies của parent, ngược lại là top-level
    commentsFlat.forEach((comment) => {
      // Đảm bảo parentComment tồn tại và có id hợp lệ
      if (
        comment.parentComment &&
        comment.parentComment.id &&
        commentMap.has(comment.parentComment.id)
      ) {
        commentMap.get(comment.parentComment.id).replies.push(comment);
      } else {
        topLevelComments.push(comment);
      }
    });

    // Hàm đệ quy để sắp xếp replies và các replies con của chúng
    const sortRepliesRecursively = (commentList) => {
      commentList.forEach((comment) => {
        if (comment.replies && comment.replies.length > 0) {
          comment.replies.sort((a, b) => new Date(b.date) - new Date(a.date));
          sortRepliesRecursively(comment.replies);
        }
      });
    };

    // Sắp xếp các bình luận cấp cao nhất theo ngày mới nhất trước
    topLevelComments.sort((a, b) => new Date(b.date) - new Date(a.date));
    sortRepliesRecursively(topLevelComments); // Sắp xếp replies của toàn bộ cây

    return topLevelComments;
  }, []);

  const calculateCommentStats = useCallback((allFetchedComments) => {
    let totalRatings = 0;
    let actualRatingsCount = 0;
    let commentCounter = 0;

    const traverseComments = (commentList) => {
      commentList.forEach((comment) => {
        commentCounter++;
        // Chỉ tính rating cho bình luận cấp cao nhất (không phải phản hồi)
        if (!comment.parentComment && comment.rating > 0) {
          totalRatings += comment.rating;
          actualRatingsCount++;
        }
        if (comment.replies && comment.replies.length > 0) {
          traverseComments(comment.replies);
        }
      });
    };

    // Bắt đầu đếm và tính toán từ tất cả bình luận phẳng
    traverseComments(allFetchedComments);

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

      const commentsData = await apiFetch(
        `/general/comment/course/${courseId}`
      );

      setAllCommentsForStats(commentsData); // Lưu tất cả comment cho việc tính toán thống kê

      // Xây dựng cây bình luận từ dữ liệu phẳng để hiển thị
      const processedComments = buildCommentTree(commentsData);
      setComments(processedComments);

      calculateCommentStats(commentsData); // Tính toán thống kê từ tất cả comment phẳng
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
  }, [courseId, calculateCommentStats, buildCommentTree]); // Thêm buildCommentTree vào dependencies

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

  // Function to render stars based on rating, using Font Awesome icons
  const renderStars = (ratingValue, isAverage = false) => {
    if (ratingValue === 0) return null;
    const starsHtml = [];
    let currentRating = ratingValue;

    for (let i = 0; i < 5; i++) {
      if (currentRating >= 1) {
        starsHtml.push(<i key={i} className="fas fa-star full-star"></i>); // Sao đầy
        currentRating--;
      } else if (currentRating >= 0.5 && isAverage) {
        // Chỉ hiển thị nửa sao cho rating trung bình
        starsHtml.push(
          <i key={i} className="fas fa-star-half-alt half-star"></i>
        ); // Sao nửa
        currentRating = 0;
      } else {
        starsHtml.push(<i key={i} className="far fa-star empty-star"></i>); // Sao rỗng (outline)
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
            {renderComments(comment.replies)}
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
