import React, { useEffect, useState, useCallback, useRef } from "react";
import { useParams } from "react-router-dom";
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2";
import "./LessonAdmin.css";

const COMMENTS_PER_PAGE = 5; // Số lượng bình luận cấp cao nhất hiển thị ban đầu
const COMMENTS_PER_REPLY_SECTION = 3; // Số lượng reply hiển thị ban đầu cho mỗi phần

const LessonAdmin = () => {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [comments, setComments] = useState([]); // State for top-level comments only
  const [totalCommentsCount, setTotalCommentsCount] = useState(0);
  const [averageRating, setAverageRating] = useState(0);
  const [ratingsCountState, setRatingsCountState] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [visibleCommentCount, setVisibleCommentCount] =
    useState(COMMENTS_PER_PAGE); // State cho "Hiển thị thêm" comment cấp cao nhất
  const [expandedReplies, setExpandedReplies] = useState({}); // { commentId: true/false } để quản lý mở/đóng replies

  const blobUrlRef = useRef(null);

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

  const calculateCommentStats = useCallback((allFetchedComments) => {
    let totalRatings = 0;
    let actualRatingsCount = 0;
    let commentCounter = 0;

    const traverseComments = (commentList) => {
      commentList.forEach((comment) => {
        commentCounter++;
        // Chỉ tính rating cho comment cấp cao nhất và có rating > 0
        if (!comment.parentComment && comment.rating > 0) {
          totalRatings += comment.rating;
          actualRatingsCount++;
        }
        if (comment.replies && comment.replies.length > 0) {
          traverseComments(comment.replies);
        }
      });
    };

    // Chỉ truyền các comment cấp cao nhất cho hàm traverse để tránh đếm trùng
    // Lưu ý: nếu bạn muốn đếm tất cả comment (bao gồm replies) thì không cần filter
    const topLevelOnlyForTraversal = allFetchedComments.filter(
      (c) => !c.parentComment
    );
    traverseComments(topLevelOnlyForTraversal);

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

      const commentsResponse = await apiFetch(
        `/general/comment/course/${courseId}`
      );

      // >>>>>>>>>>>>> ĐIỀU CHỈNH ĐỂ KHẮC PHỤC LỖI KHÔNG HIỂN THỊ BÌNH LUẬN <<<<<<<<<<<<<
      // Trích xuất mảng bình luận từ thuộc tính 'comments' của đối tượng trả về.
      // Đảm bảo rằng commentsResponse là một đối tượng và commentsResponse.comments là một mảng.
      const allFetchedComments =
        commentsResponse && Array.isArray(commentsResponse.comments)
          ? commentsResponse.comments
          : [];

      // Filter for top-level comments only for display
      const topLevelComments = allFetchedComments
        .filter((comment) => !comment.parentComment) // Lọc comment cấp cao nhất
        .sort((a, b) => new Date(b.date) - new Date(a.date)); // Sắp xếp theo ngày

      setComments(topLevelComments);
      calculateCommentStats(allFetchedComments); // Truyền tất cả comments (cấp cao nhất và replies) cho hàm tính toán thống kê
      // >>>>>>>>>>>>> KẾT THÚC ĐIỀU CHỈNH <<<<<<<<<<<<<

      setVisibleCommentCount(COMMENTS_PER_PAGE); // Reset visible comments on data fetch
      setExpandedReplies({}); // Reset trạng thái mở rộng replies khi tải dữ liệu mới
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
  }, [courseId, calculateCommentStats]);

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

  // Hàm để bật/tắt hiển thị tất cả replies cho một comment cụ thể
  const toggleExpandReplies = useCallback((commentId) => {
    setExpandedReplies((prev) => ({
      ...prev,
      [commentId]: !prev[commentId],
    }));
  }, []);

  // Function to render stars based on rating, including half-stars for average
  const renderStars = (ratingValue, isAverage = false) => {
    if (ratingValue === 0) return null;
    const fullStarIcon = "★"; // Ký tự sao đầy đủ
    const emptyStarIcon = "☆"; // Ký tự sao rỗng

    let starsHtml = [];
    let currentRating = ratingValue;

    for (let i = 0; i < 5; i++) {
      if (currentRating >= 1) {
        // Sao đầy đủ
        starsHtml.push(
          <span key={i} className="star full-star">
            {fullStarIcon}
          </span>
        );
        currentRating--;
      } else if (currentRating > 0 && isAverage) {
        // Sao nửa (chỉ cho đánh giá trung bình)
        // Dùng class 'half-star', CSS sẽ tạo hiệu ứng
        starsHtml.push(
          <span key={i} className="star half-star">
            {fullStarIcon}
          </span>
        );
        currentRating = 0; // Đã xử lý phần thập phân
      } else {
        // Sao rỗng
        starsHtml.push(
          <span key={i} className="star empty-star">
            {emptyStarIcon}
          </span>
        );
      }
    }
    return <span className="comment-rating">{starsHtml}</span>;
  };

  // Recursive function to render comments and their replies
  const renderComments = useCallback(
    (commentList) => {
      return commentList.map((comment) => {
        const isExpanded = expandedReplies[comment.id];
        const sortedReplies = comment.replies
          ? [...comment.replies].sort(
              (a, b) => new Date(b.date) - new Date(a.date)
            )
          : [];
        const repliesToDisplay = isExpanded
          ? sortedReplies
          : sortedReplies.slice(0, COMMENTS_PER_REPLY_SECTION);
        const hasMoreReplies =
          sortedReplies.length > COMMENTS_PER_REPLY_SECTION;

        return (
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
            {sortedReplies.length > 0 && (
              <div className="comment-replies-list">
                {/* Gọi đệ quy để render các replies */}
                {renderComments(repliesToDisplay)}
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
      });
    },
    [expandedReplies, toggleExpandReplies]
  ); // Thêm dependencies cho useCallback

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

                {/* BẮT ĐẦU: HIỂN THỊ BÀI TẬP */}
                <div className="lesson-assignments-section">
                  <h4>Bài tập đính kèm</h4>
                  {selectedLesson.assignments &&
                  selectedLesson.assignments.length > 0 ? (
                    <ul className="assignment-list">
                      {selectedLesson.assignments.map((assignment) => {
                        const fileUrl = getFullFileUrl(assignment.fileUrl);
                        const fileName = assignment.fileName;
                        const fileExt = fileName.split(".").pop().toLowerCase();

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
                                    // Mở xem trước ở cửa sổ mới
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
                            {/* Xem trước trực tiếp trong trang (nếu muốn, có thể bỏ nếu chỉ muốn mở tab mới) */}
                            {/* 
                            {(isPdf || isImage) && showPreviewId === assignment.id && (
                              <div className="assignment-preview">
                                {isPdf ? (
                                  <iframe src={fileUrl} width="100%" height="500px" title="PDF Preview"></iframe>
                                ) : (
                                  <img src={fileUrl} alt={fileName} style={{maxWidth:"100%", maxHeight:"300px"}} />
                                )}
                              </div>
                            )}
                            */}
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
