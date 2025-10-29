import React, { useEffect, useState } from "react";
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./HomePage.css"; // Giữ nguyên CSS chính của HomePage

// --- BẮT ĐẦU PHẦN CSS CHO MODAL (CÓ THỂ GIỮ TRONG HOMEPAGE.CSS HOẶC INLINE) ---
// Tốt nhất là thêm vào file HomePage.css nếu bạn muốn quản lý tập trung
// Hoặc giữ trong <style> tag bên dưới (nhưng không khuyến khích trong React)
const modalStyles = {
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
    animation: "fadeInModal 0.3s ease-out",
  },
  content: {
    backgroundColor: "#fff",
    padding: "30px",
    borderRadius: "12px",
    maxWidth: "800px",
    width: "90%",
    maxHeight: "90vh",
    overflowY: "auto",
    position: "relative",
    boxShadow: "0 8px 30px rgba(0, 0, 0, 0.2)",
    animation: "slideInModal 0.4s ease-out",
  },
  closeButton: {
    position: "absolute",
    top: "15px",
    right: "15px",
    background: "none",
    border: "none",
    fontSize: "2.2em",
    color: "#888",
    cursor: "pointer",
    transition: "color 0.2s",
  },
  // ... Thêm các style khác từ CourseDetailModal.css vào đây hoặc HomePage.css
  // Ví dụ:
  title: {
    fontSize: "2em",
    color: "var(--primary-dark)",
    marginBottom: "15px",
    borderBottom: "2px solid #eee",
    paddingBottom: "10px",
  },
  headerInfo: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "20px",
    fontSize: "0.95em",
    color: "var(--text-medium)",
    paddingBottom: "10px",
    borderBottom: "1px solid #f0f0f0",
  },
  courseImageWrapper: {
    width: "100%",
    height: "200px",
    overflow: "hidden",
    borderRadius: "var(--border-radius-md)",
    marginBottom: "25px",
    backgroundColor: "#f0f2f5",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  noImagePlaceholder: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    color: "#ccc",
    fontSize: "1.2em",
  },
  priceSection: {
    display: "flex",
    alignItems: "baseline",
    gap: "10px",
    marginBottom: "25px",
    borderBottom: "1px dashed #eee",
    paddingBottom: "20px",
  },
  priceLabel: {
    fontSize: "1.1em",
    fontWeight: "600",
    color: "var(--text-dark)",
  },
  promoPrices: {
    display: "flex",
    alignItems: "baseline",
    gap: "8px",
  },
  originalPrice: {
    color: "var(--original-price-color)",
    fontSize: "1em",
  },
  discountedPrice: {
    color: "var(--discount-text-color)",
    fontSize: "1.4em",
    fontWeight: "bold",
  },
  fullPrice: {
    color: "var(--full-price-color)",
    fontSize: "1.3em",
    fontWeight: "bold",
  },
  discountBadge: {
    background: "var(--promo-badge-bg)",
    color: "#fff",
    padding: "4px 8px",
    borderRadius: "6px",
    fontWeight: "bold",
    fontSize: "0.8em",
    boxShadow: "0 1px 5px rgba(0, 0, 0, 0.1)",
  },
  descriptionSection: {
    marginBottom: "25px",
  },
  lessonsSection: {
    marginBottom: "25px",
  },
  commentsSection: {
    marginBottom: "25px",
  },
  sectionTitle: {
    fontSize: "1.3em",
    color: "var(--primary)",
    marginBottom: "15px",
    borderBottom: "1px solid #f0f0f0",
    paddingBottom: "8px",
  },
  descriptionText: {
    lineHeight: "1.6",
    color: "var(--text-medium)",
    whiteSpace: "pre-wrap",
  },
  lessonsList: {
    listStyle: "none",
    padding: 0,
    margin: 0,
  },
  lessonsListItem: {
    backgroundColor: "var(--secondary-bg)",
    padding: "10px 15px",
    borderRadius: "var(--border-radius-sm)",
    marginBottom: "8px",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    color: "var(--text-dark)",
    fontSize: "0.95em",
  },
  commentItem: {
    backgroundColor: "#f9f9f9",
    padding: "12px 15px",
    borderRadius: "var(--border-radius-sm)",
    marginBottom: "10px",
    border: "1px solid #eee",
  },
  commentText: {
    margin: "0 0 5px 0",
    lineHeight: "1.5",
    color: "var(--text-dark)",
  },
  commentDate: {
    color: "var(--text-light)",
    fontSize: "0.8em",
  },
};
// --- KẾT THÚC PHẦN CSS CHO MODAL ---

const COURSE_TYPES_OPTIONS = [
  { value: "Công Nghệ Thông Tin", label: "Công Nghệ Thông Tin" },
  { value: "Toán Đại Cương", label: "Toán Đại Cương" },
  { value: "Tiếng Anh", label: "Tiếng Anh" },
  { value: "Khoa học", label: "Khoa học" },
  { value: "Nghệ thuật", label: "Nghệ thuật" },
  { value: "Triết Học", label: "Triết Học" },
  { value: "Kiến Trúc", label: "Kiến Trúc" },
  { value: "Khác", label: "Khác" },
];

export default function HomePage() {
  const [allCourses, setAllCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [userEnrollments, setUserEnrollments] = useState([]);

  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchCoursesAndEnrollments();
  }, [token]);

  useEffect(() => {
    applyFiltersAndSearch();
  }, [
    searchTerm,
    selectedCategory,
    minPrice,
    maxPrice,
    allCourses,
    userEnrollments,
  ]);

  const fetchCoursesAndEnrollments = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const coursesData = await apiFetch("/student/course");
      let currentUserEnrollments = [];

      if (token) {
        try {
          currentUserEnrollments = await apiFetch("/student/enrollments", {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
        } catch (enrollmentError) {
          console.warn(
            "Không thể lấy danh sách đăng ký của người dùng:",
            enrollmentError
          );
        }
      }
      setUserEnrollments(currentUserEnrollments);

      const coursesWithTeachers = await Promise.all(
        coursesData.map(async (course) => {
          try {
            const teacherData = await apiFetch(
              `/student/course/teacher/${course.id}`
            );

            const enrollment = currentUserEnrollments.find(
              (e) => e.courseId === course.id
            );
            const currentUserEnrollmentStatus = enrollment
              ? enrollment.status
              : null;

            return {
              ...course,
              teacherName: teacherData.fullName,
              currentUserEnrollmentStatus,
            };
          } catch (teacherError) {
            console.warn(
              `Không thể lấy thông tin giáo viên cho khóa học ID ${course.id}:`,
              teacherError
            );
            return {
              ...course,
              teacherName: "Đang cập nhật",
              currentUserEnrollmentStatus: null,
            };
          }
        })
      );

      setAllCourses(coursesWithTeachers);
      setFilteredCourses(coursesWithTeachers);
    } catch (err) {
      console.error("Lỗi khi lấy danh sách khóa học:", err);
      setError(err.message || "Không thể tải danh sách khóa học.");
      Swal.fire({
        title: "Lỗi!",
        text: err.message || "Không thể tải danh sách khóa học.",
        icon: "error",
        confirmButtonColor: "#e63757",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const applyFiltersAndSearch = () => {
    let tempCourses = [...allCourses];

    if (searchTerm) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      tempCourses = tempCourses.filter(
        (course) =>
          course.name.toLowerCase().includes(lowerCaseSearchTerm) ||
          (course.teacherName &&
            course.teacherName.toLowerCase().includes(lowerCaseSearchTerm))
      );
    }

    if (selectedCategory !== "all") {
      tempCourses = tempCourses.filter(
        (course) => course.category === selectedCategory
      );
    }

    const numMinPrice = parseFloat(minPrice);
    const numMaxPrice = parseFloat(maxPrice);

    tempCourses = tempCourses.filter((course) => {
      const currentPrice = getActualCoursePrice(course);
      if (isNaN(currentPrice)) return false;

      if (!isNaN(numMinPrice) && currentPrice < numMinPrice) {
        return false;
      }
      if (!isNaN(numMaxPrice) && currentPrice > numMaxPrice) {
        return false;
      }
      return true;
    });

    setFilteredCourses(tempCourses);
  };

  const formatVND = (price) => {
    if (price == null) return "N/A";
    const numPrice = parseFloat(price);
    if (isNaN(numPrice)) return "N/A";
    return numPrice.toLocaleString("vi-VN", {
      style: "currency",
      currency: "VND",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  };

  const getDiscountedPrice = (originalPrice, discountValue) => {
    if (
      originalPrice == null ||
      discountValue == null ||
      isNaN(originalPrice) ||
      isNaN(discountValue) ||
      parseFloat(discountValue) <= 0 ||
      parseFloat(discountValue) > 100
    ) {
      return null;
    }
    const discounted =
      parseFloat(originalPrice) * (1 - parseFloat(discountValue) / 100);
    return discounted.toFixed(0);
  };

  const isPromotionActive = (promotion) => {
    if (
      promotion?.discount_value > 0 &&
      promotion?.start_date &&
      promotion?.end_date
    ) {
      const now = new Date();
      const promoStartDate = new Date(promotion.start_date);
      promoStartDate.setHours(0, 0, 0, 0);
      const promoEndDate = new Date(promotion.end_date);
      promoEndDate.setHours(23, 59, 59, 999);

      return now >= promoStartDate && now <= promoEndDate;
    }
    return false;
  };

  const getActualCoursePrice = (course) => {
    const activePromotion = isPromotionActive(course.promotion);
    if (activePromotion) {
      return parseFloat(
        getDiscountedPrice(course.price, course.promotion.discount_value)
      );
    }
    return parseFloat(course.price);
  };

  const handleAddToCart = async (course) => {
    if (!token) {
      Swal.fire({
        title: "Bạn chưa đăng nhập!",
        text: "Vui lòng đăng nhập để thêm khóa học vào giỏ hàng.",
        icon: "warning",
        confirmButtonColor: "#5624d0",
      }).then(() => {
        navigate("/login");
      });
      return;
    }

    if (course.currentUserEnrollmentStatus === "PENDING") {
      Swal.fire({
        title: "Khóa học đang chờ xử lý!",
        text: "Bạn đã đăng ký khóa học này và đang chờ xác nhận.",
        icon: "info",
        confirmButtonColor: "#5624d0",
      });
      return;
    }
    if (course.currentUserEnrollmentStatus === "COMPLETED") {
      Swal.fire({
        title: "Khóa học đã hoàn thành!",
        text: "Bạn đã hoàn thành khóa học này.",
        icon: "info",
        confirmButtonColor: "#5624d0",
      });
      return;
    }
    if (course.currentUserEnrollmentStatus === "ACTIVE") {
      Swal.fire({
        title: "Bạn đã đăng ký khóa học này!",
        text: "Bạn đã có quyền truy cập vào khóa học này.",
        icon: "info",
        confirmButtonColor: "#5624d0",
      });
      return;
    }

    try {
      const enrollmentBody = {};

      await apiFetch(`/student/create/enrollment/course/${course.id}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(enrollmentBody),
      });

      Swal.fire({
        title: "Thành công!",
        text: `Đã thêm "${course.name}" vào giỏ hàng của bạn.`,
        icon: "success",
        confirmButtonColor: "#5624d0",
        timer: 2000,
      });
      window.dispatchEvent(new Event("cartUpdated"));
      fetchCoursesAndEnrollments();
    } catch (error) {
      console.error("Lỗi khi thêm vào giỏ hàng:", error);
      let errorMessage =
        error.message || "Không thể thêm khóa học vào giỏ hàng.";
      Swal.fire({
        title: "Lỗi!",
        text: errorMessage,
        icon: "error",
        confirmButtonColor: "#e63757",
      });
    }
  };

  const handleViewCourseDetails = async (courseId) => {
    try {
      const courseDetails = await apiFetch(`/student/course/${courseId}`);
      const teacherData = await apiFetch(`/student/course/teacher/${courseId}`);
      const lessonsData = await apiFetch(`/student/course/${courseId}/lessons`);
      const commentsData = await apiFetch(
        `/student/course/${courseId}/comments`
      );

      const courseWithFullDetails = {
        ...courseDetails,
        teacherName: teacherData.fullName,
        lessons: lessonsData,
        comments: commentsData,
        currentUserEnrollmentStatus: allCourses.find((c) => c.id === courseId)
          ?.currentUserEnrollmentStatus,
      };

      setSelectedCourse(courseWithFullDetails);
      setIsModalOpen(true);
    } catch (err) {
      console.error("Lỗi khi lấy chi tiết khóa học:", err);
      Swal.fire({
        title: "Lỗi!",
        text: "Không thể tải chi tiết khóa học.",
        icon: "error",
        confirmButtonColor: "#e63757",
      });
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedCourse(null);
  };

  if (isLoading) {
    return (
      <div className="loading-container">
        <i className="fas fa-spinner fa-spin fa-3x"></i>
        <p>Đang tải khóa học...</p>
      </div>
    );
  }

  if (error) {
    return <div className="error-message">Error: {error}</div>;
  }

  return (
    <div className="homepage-container">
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
            />
            <i className="fas fa-search search-icon"></i>
          </div>
        </div>
      </header>

      <main className="main-content">
        <aside className="sidebar">
          <h2>Bộ lọc</h2>
          <div className="filter-group">
            <h3>Thể loại</h3>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="all">Tất cả</option>
              {COURSE_TYPES_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <h3>Giá (VND)</h3>
            <div className="price-range-inputs">
              <input
                type="number"
                placeholder="Từ"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                min="0"
              />
              <span>-</span>
              <input
                type="number"
                placeholder="Đến"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                min="0"
              />
            </div>
          </div>
          <button
            className="reset-filters-btn"
            onClick={() => {
              setSearchTerm("");
              setSelectedCategory("all");
              setMinPrice("");
              setMaxPrice("");
            }}
          >
            <i className="fas fa-redo"></i> Đặt lại bộ lọc
          </button>
        </aside>

        <section className="course-listing">
          {filteredCourses.length === 0 ? (
            <div className="no-results">
              <i className="fas fa-exclamation-circle fa-4x"></i>
              <p>Không tìm thấy khóa học nào phù hợp với tiêu chí của bạn.</p>
            </div>
          ) : (
            <div className="course-grid">
              {filteredCourses.map((course) => {
                const activePromotion = isPromotionActive(course.promotion);
                const discountedPrice = activePromotion
                  ? getDiscountedPrice(
                      course.price,
                      course.promotion.discount_value
                    )
                  : null;

                const isEnrolledOrPending =
                  course.currentUserEnrollmentStatus === "PENDING" ||
                  course.currentUserEnrollmentStatus === "COMPLETED" ||
                  course.currentUserEnrollmentStatus === "ACTIVE";

                return (
                  <div key={course.id} className="course-card animated-card">
                    <div className="course-card-header">
                      <div className="bestseller-badge">Bestseller</div>
                      <div className="ratings-info">
                        <span className="rating-star">★</span>
                        <span className="rating-value">4.6</span>
                        <span className="rating-count">(10,090)</span>
                      </div>
                    </div>

                    {activePromotion && (
                      <div className="discount-badge">
                        -{course.promotion.discount_value}%
                      </div>
                    )}

                    <div className="course-image-wrapper">
                      {course.image ? (
                        <img
                          src={`http://localhost:8080/uploads/${course.image}`}
                          alt={course.name}
                          className="course-card-image"
                        />
                      ) : (
                        <div className="no-image-placeholder">
                          <i className="fas fa-image"></i>
                          <span>Không có ảnh</span>
                        </div>
                      )}
                    </div>
                    <div className="course-card-content">
                      <h3 className="course-title">{course.name}</h3>
                      <p className="course-teacher">
                        Giáo viên:{" "}
                        <strong>{course.teacherName || "Đang cập nhật"}</strong>
                      </p>
                      <div className="course-price-info">
                        {activePromotion ? (
                          <>
                            <p className="original-price">
                              <del>{formatVND(course.price)}</del>
                            </p>
                            <p className="discounted-price">
                              <strong>{formatVND(discountedPrice)}</strong>
                            </p>
                            <p className="promotion-end-date">
                              <i className="fas fa-clock"></i> Kết thúc:{" "}
                              {new Date(
                                course.promotion.end_date
                              ).toLocaleDateString("vi-VN")}
                            </p>
                          </>
                        ) : (
                          <p className="full-price">
                            <strong>{formatVND(course.price)}</strong>
                          </p>
                        )}
                      </div>
                      <div className="course-actions">
                        <button
                          className="btn-view-details"
                          onClick={() => handleViewCourseDetails(course.id)}
                        >
                          <i className="fas fa-info-circle"></i> Chi tiết
                        </button>
                        <button
                          className="btn-add-cart"
                          onClick={() => handleAddToCart(course)}
                          disabled={isEnrolledOrPending}
                          style={{
                            backgroundColor: isEnrolledOrPending
                              ? "#cccccc"
                              : "",
                            cursor: isEnrolledOrPending
                              ? "not-allowed"
                              : "pointer",
                          }}
                        >
                          {course.currentUserEnrollmentStatus === "PENDING" ? (
                            <>
                              <i className="fas fa-hourglass-half"></i> Chờ
                              duyệt
                            </>
                          ) : course.currentUserEnrollmentStatus ===
                              "COMPLETED" ||
                            course.currentUserEnrollmentStatus === "ACTIVE" ? (
                            <>
                              <i className="fas fa-check-circle"></i> Đã đăng ký
                            </>
                          ) : (
                            <>
                              <i className="fas fa-cart-plus"></i> Thêm giỏ hàng
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Course Detail Modal - Gộp trực tiếp vào đây */}
      {isModalOpen && selectedCourse && (
        <div style={modalStyles.overlay} onClick={closeModal}>
          <div style={modalStyles.content} onClick={(e) => e.stopPropagation()}>
            <button style={modalStyles.closeButton} onClick={closeModal}>
              &times;
            </button>
            <h2 style={modalStyles.title}>{selectedCourse.name}</h2>
            <div style={modalStyles.headerInfo}>
              <p>
                Giáo viên:{" "}
                <strong>{selectedCourse.teacherName || "Đang cập nhật"}</strong>
              </p>
              <p>
                Thể loại: <strong>{selectedCourse.category}</strong>
              </p>
            </div>

            <div style={modalStyles.courseImageWrapper}>
              {selectedCourse.image ? (
                <img
                  src={`http://localhost:8080/uploads/${selectedCourse.image}`}
                  alt={selectedCourse.name}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                <div style={modalStyles.noImagePlaceholder}>
                  <i className="fas fa-image"></i>
                  <span>Không có ảnh</span>
                </div>
              )}
            </div>

            <div style={modalStyles.priceSection}>
              <p style={modalStyles.priceLabel}>Giá khóa học:</p>
              {selectedCourse.promotion &&
              selectedCourse.promotion.discount_value > 0 ? (
                <div style={modalStyles.promoPrices}>
                  <span style={modalStyles.originalPrice}>
                    <del>{formatVND(selectedCourse.price)}</del>
                  </span>
                  <span style={modalStyles.discountedPrice}>
                    {formatVND(
                      selectedCourse.price *
                        (1 - selectedCourse.promotion.discount_value / 100)
                    )}
                  </span>
                  <span style={modalStyles.discountBadge}>
                    -{selectedCourse.promotion.discount_value}%
                  </span>
                </div>
              ) : (
                <span style={modalStyles.fullPrice}>
                  {formatVND(selectedCourse.price)}
                </span>
              )}
            </div>

            <div style={modalStyles.descriptionSection}>
              <h3 style={modalStyles.sectionTitle}>Mô tả:</h3>
              <p style={modalStyles.descriptionText}>
                {selectedCourse.description}
              </p>
            </div>

            <div style={modalStyles.lessonsSection}>
              <h3 style={modalStyles.sectionTitle}>Bài học:</h3>
              {selectedCourse.lessons && selectedCourse.lessons.length > 0 ? (
                <ul style={modalStyles.lessonsList}>
                  {selectedCourse.lessons.map((lesson) => (
                    <li key={lesson.id} style={modalStyles.lessonsListItem}>
                      <i className="fas fa-play-circle"></i> {lesson.title}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>Chưa có bài học nào được thêm.</p>
              )}
            </div>

            <div style={modalStyles.commentsSection}>
              <h3 style={modalStyles.sectionTitle}>Bình luận:</h3>
              {selectedCourse.comments && selectedCourse.comments.length > 0 ? (
                <ul style={modalStyles.lessonsList}>
                  {" "}
                  {/* Reusing lessonsList style */}
                  {selectedCourse.comments.map((comment) => (
                    <li key={comment.id} style={modalStyles.commentItem}>
                      <p style={modalStyles.commentText}>
                        <strong>
                          {comment.user ? comment.user.username : "Ẩn danh"}
                        </strong>
                        : {comment.content}
                      </p>
                      <small style={modalStyles.commentDate}>
                        {new Date(comment.date).toLocaleDateString("vi-VN")}
                      </small>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>Chưa có bình luận nào.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
