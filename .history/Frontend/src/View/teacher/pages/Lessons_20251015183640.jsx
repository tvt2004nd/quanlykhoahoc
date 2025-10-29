import React, { useEffect, useState, useCallback, useRef } from "react";
import { useParams } from "react-router-dom";
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2";
import "./Lessons.css";

const Lessons = () => {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State for Add/Edit Lesson Form
  const [showLessonForm, setShowLessonForm] = useState(false);
  const [isEditingLesson, setIsEditingLesson] = useState(false);
  const [currentLesson, setCurrentLesson] = useState(null);
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonVideoFile, setLessonVideoFile] = useState(null);
  const [videoPreview, setVideoPreview] = useState(null);

  // State for Add/Edit Promotion Form
  const [showPromotionForm, setShowPromotionForm] = useState(false);
  const [isEditingPromotion, setIsEditingPromotion] = useState(false);
  const [currentPromotion, setCurrentPromotion] = useState(null);
  const [discountValue, setDiscountValue] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // New state for promotion filter
  const [promotionFilter, setPromotionFilter] = useState("all"); // 'all', 'active', 'upcoming', 'expired'

  // Ref để theo dõi Blob URL đã tạo để dọn dẹp
  const blobUrlRef = useRef(null);

  // Helper to get the full URL for video playback
  const getFullVideoUrl = useCallback((relativePath) => {
    if (!relativePath) return null;
    if (relativePath.startsWith("blob:") || relativePath.startsWith("http")) {
      return relativePath;
    }
    return `http://localhost:8080${relativePath}`;
  }, []);

  const fetchCourseData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const courseData = await apiFetch(`/teacher/course/${courseId}`);
      setCourse(courseData);

      const lessonsData = await apiFetch(`/teacher/course/${courseId}/lessons`);
      setLessons(lessonsData);

      const promotionsData = await apiFetch(
        `/teacher/course/${courseId}/promotions`
      );
      setPromotions(promotionsData);
    } catch (err) {
      console.error("Lỗi khi tải dữ liệu khóa học và bài học:", err);
      setError(err.message || "Không thể tải dữ liệu khóa học và bài học.");
      Swal.fire({
        title: "Lỗi!",
        text: err.message || "Không thể tải dữ liệu khóa học và bài học.",
        icon: "error",
        confirmButtonColor: "#e63757",
      });
    } finally {
      setLoading(false);
    }
  }, [courseId]);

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

  // --- Lesson Form Logic ---
  const resetLessonForm = useCallback(() => {
    setLessonTitle("");
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
    }
    setLessonVideoFile(null);
    setVideoPreview(null);
    setCurrentLesson(null);
    setIsEditingLesson(false);
  }, []);

  const handleAddLessonClick = () => {
    setIsEditingLesson(false);
    resetLessonForm();
    setShowLessonForm(true);
  };

  const handleEditLessonClick = useCallback(
    (lesson) => {
      setIsEditingLesson(true);
      setCurrentLesson(lesson);
      setLessonTitle(lesson.title);
      setLessonVideoFile(null);

      const fullVideoUrl = getFullVideoUrl(lesson.videoUrl);
      setVideoPreview(fullVideoUrl);
      setShowLessonForm(true);
    },
    [getFullVideoUrl]
  );

  const handleDeleteLesson = async (lessonId) => {
    Swal.fire({
      title: "Bạn có chắc không?",
      text: "Bạn sẽ không thể hoàn tác thao tác này!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Vâng, xóa nó!",
      cancelButtonText: "Hủy",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await apiFetch(`/teacher/delete/lesson/${lessonId}`, {
            method: "DELETE",
          });
          Swal.fire({
            title: "Đã xóa!",
            text: "Bài học của bạn đã được xóa thành công.",
            icon: "success",
            confirmButtonColor: "#5624d0",
          });
          fetchCourseData();
        } catch (error) {
          console.error("Lỗi khi xóa bài học:", error);
          Swal.fire({
            title: "Lỗi!",
            text: error.message || "Không thể xóa bài học. Vui lòng thử lại.",
            icon: "error",
            confirmButtonColor: "#e63757",
          });
        }
      }
    });
  };

  const handleSubmitLesson = async (e) => {
    e.preventDefault();

    if (!lessonTitle.trim()) {
      Swal.fire({
        title: "Lỗi nhập liệu!",
        text: "Tiêu đề bài học không được để trống.",
        icon: "warning",
        confirmButtonText: "Sửa lại",
        confirmButtonColor: "#e63757",
      });
      return;
    }

    const formData = new FormData();
    formData.append("title", lessonTitle);
    formData.append("courseId", courseId);

    if (lessonVideoFile) {
      formData.append("videoFile", lessonVideoFile);
    } else if (isEditingLesson && currentLesson?.videoUrl) {
      // You might need to tell backend to keep existing video if no new file is selected
    }

    try {
      if (isEditingLesson) {
        await apiFetch(`/teacher/update/lesson/${currentLesson.id}`, {
          method: "PUT",
          body: formData,
        });
        Swal.fire({
          title: "Cập nhật thành công!",
          text: "Bài học của bạn đã được cập nhật.",
          icon: "success",
          confirmButtonText: "OK",
          confirmButtonColor: "#5624d0",
          timer: 2500,
          timerProgressBar: true,
        });
      } else {
        await apiFetch("/add/lesson", {
          method: "POST",
          body: formData,
        });
        Swal.fire({
          title: "Thêm thành công!",
          text: "Bài học mới đã được tạo.",
          icon: "success",
          confirmButtonText: "Tuyệt vời!",
          confirmButtonColor: "#5624d0",
          timer: 2500,
          timerProgressBar: true,
        });
      }
      setShowLessonForm(false);
      resetLessonForm();
      fetchCourseData();
    } catch (error) {
      console.error("Lỗi khi gửi bài học:", error);
      Swal.fire({
        title: "Lỗi!",
        text: error.message || "Không thể lưu bài học. Vui lòng thử lại.",
        icon: "error",
        confirmButtonText: "Đã hiểu",
        confirmButtonColor: "#e63757",
      });
    }
  };

  const handleVideoFileChange = (e) => {
    const file = e.target.files[0];

    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
    }

    if (file) {
      const newBlobUrl = URL.createObjectURL(file);
      setLessonVideoFile(file);
      setVideoPreview(newBlobUrl);
      blobUrlRef.current = newBlobUrl;
    } else {
      setLessonVideoFile(null);
      if (isEditingLesson && currentLesson?.videoUrl) {
        setVideoPreview(getFullVideoUrl(currentLesson.videoUrl));
      } else {
        setVideoPreview(null);
      }
    }
  };

  // --- Promotion Form Logic ---
  const resetPromotionForm = useCallback(() => {
    setDiscountValue("");
    setStartDate("");
    setEndDate("");
    setCurrentPromotion(null);
    setIsEditingPromotion(false);
  }, []);

  const handleAddPromotionClick = () => {
    setIsEditingPromotion(false);
    resetPromotionForm();

    // Check for existing active promotions and set default start date
    const now = new Date();
    let defaultStartDate = new Date(now);

    const activePromotions = promotions.filter((promo) => {
      const endDate = new Date(promo.endDate);
      return endDate >= now;
    });

    if (activePromotions.length > 0) {
      // Find the latest end date among active promotions
      const latestEndDate = activePromotions.reduce((latest, promo) => {
        const promoEndDate = new Date(promo.endDate);
        return promoEndDate > latest ? promoEndDate : latest;
      }, new Date(0)); // Start with a very old date

      // New promotion must start at least one day after the latest active one ends
      defaultStartDate = new Date(latestEndDate);
      defaultStartDate.setDate(defaultStartDate.getDate() + 1);
    }

    // Format to YYYY-MM-DD for input type="date"
    const formattedDefaultStartDate = defaultStartDate
      .toISOString()
      .split("T")[0];
    setStartDate(formattedDefaultStartDate);

    setShowPromotionForm(true);
  };

  const handleEditPromotionClick = useCallback((promotion) => {
    setIsEditingPromotion(true);
    setCurrentPromotion(promotion);
    setDiscountValue(promotion.discountValue);
    setStartDate(promotion.startDate.split("T")[0]); // Format date for input
    setEndDate(promotion.endDate.split("T")[0]); // Format date for input
    setShowPromotionForm(true);
  }, []);

  const handleDeletePromotion = async (promotionId) => {
    Swal.fire({
      title: "Bạn có chắc không?",
      text: "Bạn sẽ không thể hoàn tác thao tác này!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Vâng, xóa nó!",
      cancelButtonText: "Hủy",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await apiFetch(`/teacher/delete/promotion/${promotionId}`, {
            method: "DELETE",
          });
          Swal.fire({
            title: "Đã xóa!",
            text: "Khuyến mãi đã được xóa thành công.",
            icon: "success",
            confirmButtonColor: "#5624d0",
          });
          fetchCourseData(); // Re-fetch data
        } catch (error) {
          console.error("Lỗi khi xóa khuyến mãi:", error);
          Swal.fire({
            title: "Lỗi!",
            text:
              error.message || "Không thể xóa khuyến mãi. Vui lòng thử lại.",
            icon: "error",
            confirmButtonColor: "#e63757",
          });
        }
      }
    });
  };

  const handleSubmitPromotion = async (e) => {
    e.preventDefault();

    if (!discountValue || !startDate || !endDate) {
      Swal.fire({
        title: "Lỗi nhập liệu!",
        text: "Vui lòng điền đầy đủ thông tin khuyến mãi.",
        icon: "warning",
        confirmButtonText: "Sửa lại",
        confirmButtonColor: "#e63757",
      });
      return;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const now = new Date();
    now.setHours(0, 0, 0, 0); // Normalize 'now' to start of day for comparison

    if (start >= end) {
      Swal.fire({
        title: "Lỗi ngày!",
        text: "Ngày bắt đầu phải trước ngày kết thúc.",
        icon: "warning",
        confirmButtonText: "Sửa lại",
        confirmButtonColor: "#e63757",
      });
      return;
    }

    if (!isEditingPromotion) {
      // Logic for adding a new promotion
      const activePromotions = promotions.filter((promo) => {
        const promoEndDate = new Date(promo.endDate);
        return promoEndDate >= now;
      });

      if (activePromotions.length > 0) {
        const latestEndDate = activePromotions.reduce((latest, promo) => {
          const promoEndDate = new Date(promo.endDate);
          return promoEndDate > latest ? promoEndDate : latest;
        }, new Date(0));

        // New promotion's start date must be strictly after the latest end date
        if (start <= latestEndDate) {
          Swal.fire({
            title: "Lỗi ngày bắt đầu!",
            text: `Khuyến mãi mới phải bắt đầu sau ngày ${latestEndDate.toLocaleDateString()} (ngày kết thúc của khuyến mãi hiện tại).`,
            icon: "warning",
            confirmButtonText: "Sửa lại",
            confirmButtonColor: "#e63757",
          });
          return;
        }
      } else {
        // If no active promotions, new promotion can start today or later
        if (start < now) {
          Swal.fire({
            title: "Lỗi ngày bắt đầu!",
            text: "Ngày bắt đầu không thể ở trong quá khứ.",
            icon: "warning",
            confirmButtonText: "Sửa lại",
            confirmButtonColor: "#e63757",
          });
          return;
        }
      }
    } else {
      // Logic for editing an existing promotion
      // If editing, ensure the new dates are valid relative to 'now' and other promotions
      // For simplicity, we'll allow editing an active promotion's end date to be sooner or later,
      // but still enforce start < end. More complex rules might be needed here depending on business logic.
      if (
        currentPromotion &&
        new Date(currentPromotion.startDate) < now &&
        start < now
      ) {
        // If original start date was in the past, and new start date is also in the past,
        // prevent moving it *further* into the past.
        // For simplicity, just check if the new start date is before original.
        if (start < new Date(currentPromotion.startDate)) {
          Swal.fire({
            title: "Lỗi ngày bắt đầu!",
            text: "Không thể thay đổi ngày bắt đầu về quá khứ xa hơn nếu khuyến mãi đã bắt đầu.",
            icon: "warning",
            confirmButtonText: "Sửa lại",
            confirmButtonColor: "#e63757",
          });
          return;
        }
      }
    }

    const promotionData = {
      discount_value: parseFloat(discountValue),
      start_date: startDate,
      end_date: endDate,
    };

    try {
      if (isEditingPromotion) {
        await apiFetch(`/teacher/update/promotion/${currentPromotion.id}`, {
          method: "POST", // Backend uses POST for update
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(promotionData),
        });
        Swal.fire({
          title: "Cập nhật thành công!",
          text: "Khuyến mãi đã được cập nhật.",
          icon: "success",
          confirmButtonText: "OK",
          confirmButtonColor: "#5624d0",
          timer: 2500,
          timerProgressBar: true,
        });
      } else {
        await apiFetch(`/teacher/add/promotion/course/${courseId}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(promotionData),
        });
        Swal.fire({
          title: "Thêm thành công!",
          text: "Khuyến mãi mới đã được tạo.",
          icon: "success",
          confirmButtonText: "Tuyệt vời!",
          confirmButtonColor: "#5624d0",
          timer: 2500,
          timerProgressBar: true,
        });
      }
      setShowPromotionForm(false);
      resetPromotionForm();
      fetchCourseData(); // Re-fetch all data
    } catch (error) {
      console.error("Lỗi khi gửi khuyến mãi:", error);
      Swal.fire({
        title: "Lỗi!",
        text: error.message || "Không thể lưu khuyến mãi. Vui lòng thử lại.",
        icon: "error",
        confirmButtonText: "Đã hiểu",
        confirmButtonColor: "#e63757",
      });
    }
  };

  // Helper function to determine promotion status
  const getPromotionStatus = (promo) => {
    const now = new Date();
    const startDate = new Date(promo.startDate);
    const endDate = new Date(promo.endDate);

    if (now >= startDate && now <= endDate) {
      return { text: "Đang diễn ra", class: "status-active", type: "active" };
    } else if (now < startDate) {
      return {
        text: "Sắp diễn ra",
        class: "status-upcoming",
        type: "upcoming",
      };
    } else {
      return { text: "Đã kết thúc", class: "status-expired", type: "expired" };
    }
  };

  // Filtered promotions based on promotionFilter state
  const filteredPromotions = promotions.filter((promo) => {
    const status = getPromotionStatus(promo).type;
    if (promotionFilter === "all") return true;
    return status === promotionFilter;
  });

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
    <div className="lessons-container">
      <div className="lessons-header">
        <h1>
          Bài học trong khóa học:{" "}
          <span className="course-title-highlight">{course.name}</span>
        </h1>
      </div>

      <div className="lessons-content-grid">
        {/* Left Panel: Course Info, Promotions, and Lesson List (1/3 width) */}
        <div className="lessons-sidebar">
          <div className="course-info-card">
            <h3>{course.name}</h3>
            <p className="course-sidebar-description">{course.description}</p>
          </div>

          {/* New: Promotions Section */}
          <div className="promotion-list-card">
            <div className="promotion-list-card-header">
              <h4>Chương trình khuyến mãi</h4>
              <button
                className="add-promotion-btn"
                onClick={handleAddPromotionClick}
              >
                Thêm khuyến mãi
              </button>
            </div>

            <div className="promotion-filter-controls">
              <label htmlFor="promotionStatusFilter">Trạng thái:</label>
              <select
                id="promotionStatusFilter"
                value={promotionFilter}
                onChange={(e) => setPromotionFilter(e.target.value)}
                className="promotion-status-select"
              >
                <option value="all">Tất cả</option>
                <option value="active">Đang diễn ra</option>
                <option value="upcoming">Sắp diễn ra</option>
                <option value="expired">Đã kết thúc</option>
              </select>
            </div>

            {filteredPromotions.length === 0 ? (
              <p className="no-promotions-message">
                Không có khuyến mãi nào với trạng thái đã chọn.
              </p>
            ) : (
              <div className="promotion-items-scroll-container">
                <ul className="promotion-items">
                  {filteredPromotions.map((promo) => {
                    const { text: statusText, class: statusClass } =
                      getPromotionStatus(promo);

                    return (
                      <li key={promo.id} className="promotion-item">
                        <div className="promotion-details">
                          <span className="promotion-discount">
                            Giảm giá: {promo.discountValue}%
                          </span>
                          <span className={`promotion-status ${statusClass}`}>
                            ({statusText})
                          </span>
                          <p className="promotion-dates">
                            {new Date(promo.startDate).toLocaleDateString()}{" "}
                            {" - "}
                            {new Date(promo.endDate).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="promotion-actions">
                          <button
                            className="edit-promotion-btn"
                            onClick={() => handleEditPromotionClick(promo)}
                            title="Chỉnh sửa khuyến mãi"
                          >
                            Sửa
                          </button>
                          <button
                            className="delete-promotion-btn"
                            onClick={() => handleDeletePromotion(promo.id)}
                            title="Xóa khuyến mãi"
                          >
                            Xóa
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>

          <div className="lesson-list-card">
            <div className="lesson-list-card-header">
              <h4>Danh sách bài học</h4>
              <button className="add-lesson-btn" onClick={handleAddLessonClick}>
                Thêm bài học
              </button>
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
                  >
                    <span
                      onClick={() => handleLessonSelection(lesson)}
                      className="lesson-title-clickable"
                      title={lesson.title}
                    >
                      {lesson.title}
                    </span>
                    <div className="lesson-actions">
                      <button
                        className="edit-lesson-btn"
                        onClick={() => handleEditLessonClick(lesson)}
                        title="Chỉnh sửa bài học"
                      >
                        Sửa
                      </button>
                      <button
                        className="delete-lesson-btn"
                        onClick={() => handleDeleteLesson(lesson.id)}
                        title="Xóa bài học"
                      >
                        Xóa
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Right Panel: Video Player and Comments (2/3 width) */}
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
            <h3>Bình luận</h3>
            <div className="comment-input">
              <textarea placeholder="Viết bình luận của bạn..."></textarea>
              <button>Gửi bình luận</button>
            </div>
            <div className="comment-list">
              <div className="comment-item">
                <p>
                  <strong>Nguyen Van A:</strong> Bài học rất hay và dễ hiểu!
                </p>
                <span className="comment-date">2 ngày trước</span>
              </div>
              <div className="comment-item">
                <p>
                  <strong>Tran Thi B:</strong> Giáo viên giảng bài chi tiết quá,
                  rất thích.
                </p>
                <span className="comment-date">1 ngày trước</span>
              </div>
              <div className="comment-item">
                <p>
                  <strong>Le Van C:</strong> Có thể thêm phụ đề tiếng Việt không
                  ạ?
                </p>
                <span className="comment-date">Hôm nay</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lesson Add/Edit Form Modal */}
      {showLessonForm && (
        <div
          className="lesson-form-modal-overlay"
          onClick={() => {
            setShowLessonForm(false);
            resetLessonForm();
          }}
        >
          <div
            className="lesson-form-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close-btn"
              onClick={() => {
                setShowLessonForm(false);
                resetLessonForm();
              }}
              title="Đóng"
            >
              &times;
            </button>
            <h2>
              {isEditingLesson ? "Chỉnh sửa Bài học" : "Thêm Bài học mới"}
            </h2>
            <form onSubmit={handleSubmitLesson}>
              <div className="form-group">
                <label htmlFor="lessonTitle">Tiêu đề Bài học:</label>
                <input
                  type="text"
                  id="lessonTitle"
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  required
                  aria-label="Tiêu đề bài học"
                />
              </div>
              <div className="form-group">
                <label htmlFor="lessonVideoFile">
                  Video Bài học (chỉ chấp nhận MP4):
                </label>
                <input
                  type="file"
                  id="lessonVideoFile"
                  accept="video/mp4"
                  onChange={handleVideoFileChange}
                  aria-label="Chọn file video bài học"
                />
                {videoPreview && (
                  <div className="video-preview-wrapper">
                    <video
                      controls
                      src={videoPreview}
                      className="video-preview-player"
                      title="Xem trước video"
                    >
                      Trình duyệt của bạn không hỗ trợ thẻ video.
                    </video>
                    <p className="video-preview-text">
                      {lessonVideoFile
                        ? "Video mới (đang xem trước)"
                        : "Video hiện tại"}
                    </p>
                  </div>
                )}
              </div>
              <div className="form-actions">
                <button type="submit">
                  {isEditingLesson ? "Cập nhật Bài học" : "Tạo Bài học"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowLessonForm(false);
                    resetLessonForm();
                  }}
                >
                  Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Promotion Add/Edit Form Modal */}
      {showPromotionForm && (
        <div
          className="promotion-form-modal-overlay"
          onClick={() => {
            setShowPromotionForm(false);
            resetPromotionForm();
          }}
        >
          <div
            className="promotion-form-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close-btn"
              onClick={() => {
                setShowPromotionForm(false);
                resetPromotionForm();
              }}
              title="Đóng"
            >
              &times;
            </button>
            <h2>
              {isEditingPromotion
                ? "Chỉnh sửa Khuyến mãi"
                : "Thêm Khuyến mãi mới"}
            </h2>
            <form onSubmit={handleSubmitPromotion}>
              <div className="form-group">
                <label htmlFor="discountValue">Giá trị giảm giá (%):</label>
                <input
                  type="number"
                  id="discountValue"
                  value={discountValue}
                  onChange={(e) => setDiscountValue(e.target.value)}
                  min="1"
                  max="100"
                  required
                  aria-label="Giá trị giảm giá"
                />
              </div>
              <div className="form-group">
                <label htmlFor="startDate">Ngày bắt đầu:</label>
                <input
                  type="date"
                  id="startDate"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                  aria-label="Ngày bắt đầu khuyến mãi"
                />
              </div>
              <div className="form-group">
                <label htmlFor="endDate">Ngày kết thúc:</label>
                <input
                  type="date"
                  id="endDate"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  required
                  aria-label="Ngày kết thúc khuyến mãi"
                />
              </div>
              <div className="form-actions">
                <button type="submit">
                  {isEditingPromotion
                    ? "Cập nhật Khuyến mãi"
                    : "Tạo Khuyến mãi"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowPromotionForm(false);
                    resetPromotionForm();
                  }}
                >
                  Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Lessons;
