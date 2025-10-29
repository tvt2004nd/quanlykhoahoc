import React, { useEffect, useState } from "react";
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./HomePage.css"; // Đảm bảo CSS được import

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
  const [currentUserId, setCurrentUserId] = useState(null); // THÊM STATE NÀY

  // States mới cho Modal
  const [showCourseDetailModal, setShowCourseDetailModal] = useState(false);
  const [selectedCourseForDetail, setSelectedCourseForDetail] = useState(null);

  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  // Effect để fetch khóa học và user ID khi component mount hoặc token thay đổi
  useEffect(() => {
    fetchCourses();
    if (token) {
      fetchCurrentUserId();
    } else {
      setCurrentUserId(null); // Reset user ID nếu không có token
    }
  }, [token]);

  // Effect để áp dụng bộ lọc và tìm kiếm khi các dependencies thay đổi
  useEffect(() => {
    applyFiltersAndSearch();
  }, [searchTerm, selectedCategory, minPrice, maxPrice, allCourses]);

  // Hàm để lấy ID của người dùng hiện tại
  const fetchCurrentUserId = async () => {
    try {
      // GIẢ ĐỊNH có endpoint /student/profile để lấy thông tin người dùng
      // Thay đổi nếu endpoint của bạn khác
      const userData = await apiFetch("/student/profile", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setCurrentUserId(userData.id);
    } catch (err) {
      console.error("Lỗi khi lấy ID người dùng hiện tại:", err);
      // Xử lý lỗi, có thể do token hết hạn hoặc người dùng chưa đăng nhập đầy đủ
      setCurrentUserId(null);
    }
  };

  const fetchCourses = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await apiFetch("/student/course");

      const coursesWithTeachers = await Promise.all(
        data.map(async (course) => {
          try {
            // Lấy thông tin giáo viên cho từng khóa học
            const teacherData = await apiFetch(
              `/student/course/teacher/${course.id}`
            );
            return { ...course, teacherName: teacherData.fullName };
          } catch (teacherError) {
            console.warn(
              `Không thể lấy thông tin giáo viên cho khóa học ID ${course.id}:`,
              teacherError
            );
            return { ...course, teacherName: "Đang cập nhật" };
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
      promoStartDate.setHours(0, 0, 0, 0); // Đặt giờ về 00:00:00 của ngày bắt đầu
      const promoEndDate = new Date(promotion.end_date);
      promoEndDate.setHours(23, 59, 59, 999); // Đặt giờ về 23:59:59 của ngày kết thúc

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

    if (!currentUserId) {
      Swal.fire({
        title: "Lỗi!",
        text: "Không thể xác định thông tin người dùng. Vui lòng thử lại hoặc đăng nhập lại.",
        icon: "error",
        confirmButtonColor: "#e63757",
      });
      return;
    }

    // --- LOGIC MỚI: KIỂM TRA TRẠNG THÁI ĐĂNG KÝ CỦA NGƯỜI DÙNG HIỆN TẠI ---
    const userEnrollment = course.enrollments.find(
      (enrollment) =>
        enrollment.studentId === currentUserId && // Đảm bảo trường này là studentId trong enrollment object
        (enrollment.status === "PENDING" || enrollment.status === "COMPLETED")
    );

    if (userEnrollment) {
      let message = "";
      if (userEnrollment.status === "PENDING") {
        message =
          "Bạn đã đăng ký khóa học này và đang chờ duyệt. Không thể thêm vào giỏ hàng.";
      } else if (userEnrollment.status === "COMPLETED") {
        message =
          "Bạn đã hoàn thành khóa học này. Không thể thêm vào giỏ hàng.";
      }

      Swal.fire({
        title: "Không thể thêm!",
        text: message,
        icon: "info",
        confirmButtonColor: "#e63757",
      });
      return;
    }
    // --- KẾT THÚC LOGIC MỚI ---

    try {
      // Enrollment API call. body có thể rỗng hoặc chứa dữ liệu cần thiết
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
      window.dispatchEvent(new Event("cartUpdated")); // Thông báo giỏ hàng đã cập nhật
      fetchCourses(); // Cập nhật lại danh sách khóa học để hiển thị trạng thái mới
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

  // Cập nhật hàm này để lấy chi tiết khóa học VÀ thông tin giáo viên
  const handleViewCourseDetails = async (courseId) => {
    try {
      // 1. Lấy chi tiết khóa học
      const courseDetails = await apiFetch(`/student/course/${courseId}`);

      // 2. Lấy thông tin giáo viên riêng
      let teacherName = "Đang cập nhật";
      try {
        const teacherData = await apiFetch(
          `/student/course/teacher/${courseId}`
        );
        teacherName = teacherData.fullName;
      } catch (teacherError) {
        console.warn(
          `Không thể lấy thông tin giáo viên cho khóa học ID ${courseId} trong modal:`,
          teacherError
        );
      }

      // 3. Gộp thông tin giáo viên vào đối tượng khóa học
      setSelectedCourseForDetail({ ...courseDetails, teacherName });
      setShowCourseDetailModal(true);
    } catch (err) {
      console.error("Lỗi khi tải chi tiết khóa học:", err);
      Swal.fire({
        title: "Lỗi!",
        text: err.message || "Không thể tải chi tiết khóa học.",
        icon: "error",
        confirmButtonColor: "#e63757",
      });
    }
  };

  const closeCourseDetailModal = () => {
    setShowCourseDetailModal(false);
    setSelectedCourseForDetail(null);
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
          <h2>
            <i className="fas fa-filter"></i> Bộ lọc
          </h2>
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

                // Kiểm tra trạng thái đăng ký của người dùng hiện tại
                const userEnrollmentStatus =
                  currentUserId &&
                  course.enrollments.find(
                    (enrollment) => enrollment.studentId === currentUserId
                  )?.status;

                const canAddToCart =
                  currentUserId && // Phải có user ID
                  userEnrollmentStatus !== "PENDING" && // Không phải pending
                  userEnrollmentStatus !== "COMPLETED"; // Không phải completed

                return (
                  <div key={course.id} className="course-card animated-card">
                    <div className="course-card-header">
                      {/* Hiển thị badge trạng thái đăng ký của người dùng */}
                      {currentUserId && userEnrollmentStatus === "PENDING" && (
                        <div className="course-status-badge pending">
                          <i className="fas fa-hourglass-half"></i> Chờ duyệt
                        </div>
                      )}
                      {currentUserId &&
                        userEnrollmentStatus === "COMPLETED" && (
                          <div className="course-status-badge completed">
                            <i className="fas fa-check-circle"></i> Đã hoàn
                            thành
                          </div>
                        )}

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
                          disabled={!canAddToCart}
                          style={{
                            cursor: canAddToCart ? "pointer" : "not-allowed",
                            opacity: canAddToCart ? 1 : 0.6,
                          }}
                        >
                          <i className="fas fa-cart-plus"></i>{" "}
                          {!token
                            ? "Đăng nhập để mua" // Hiển thị khi chưa đăng nhập
                            : !currentUserId
                            ? "Đang tải..." // Hiển thị khi đang chờ load user ID
                            : userEnrollmentStatus === "PENDING"
                            ? "Chờ duyệt"
                            : userEnrollmentStatus === "COMPLETED"
                            ? "Đã hoàn thành"
                            : "Thêm giỏ hàng"}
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

      {/* Course Detail Modal */}
      {showCourseDetailModal && selectedCourseForDetail && (
        <div className="modal-overlay" onClick={closeCourseDetailModal}>
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()} // Ngăn chặn sự kiện click lan ra overlay
          >
            <button
              className="modal-close-btn"
              onClick={closeCourseDetailModal}
            >
              &times;
            </button>
            <div className="modal-header">
              <h2 className="modal-title">{selectedCourseForDetail.name}</h2>
            </div>
            <div className="modal-body">
              <div className="modal-image-wrapper">
                {selectedCourseForDetail.image ? (
                  <img
                    src={`http://localhost:8080/uploads/${selectedCourseForDetail.image}`}
                    alt={selectedCourseForDetail.name}
                    className="modal-course-image"
                  />
                ) : (
                  <div className="no-image-placeholder-modal">
                    <i className="fas fa-image fa-3x"></i>
                    <span>Không có ảnh</span>
                  </div>
                )}
              </div>

              <div className="modal-details">
                <p>
                  <strong>Giáo viên:</strong>{" "}
                  {selectedCourseForDetail.teacherName || "Đang cập nhật"}
                </p>
                <p>
                  <strong>Thể loại:</strong> {selectedCourseForDetail.category}
                </p>

                {/* Hiển thị trạng thái đăng ký của người dùng hiện tại trong modal */}
                {currentUserId &&
                  selectedCourseForDetail.enrollments.find(
                    (enrollment) => enrollment.studentId === currentUserId
                  )?.status === "PENDING" && (
                    <p className="modal-user-enrollment-status">
                      <strong>Trạng thái đăng ký của bạn:</strong>{" "}
                      <span className="status-pending">Đang chờ duyệt</span>
                    </p>
                  )}
                {currentUserId &&
                  selectedCourseForDetail.enrollments.find(
                    (enrollment) => enrollment.studentId === currentUserId
                  )?.status === "COMPLETED" && (
                    <p className="modal-user-enrollment-status">
                      <strong>Trạng thái đăng ký của bạn:</strong>{" "}
                      <span className="status-completed">Đã hoàn thành</span>
                    </p>
                  )}
                {/* Kết thúc hiển thị trạng thái đăng ký của người dùng hiện tại */}

                <p className="modal-description">
                  <strong>Mô tả:</strong> {selectedCourseForDetail.description}
                </p>

                <div className="modal-price-section">
                  {isPromotionActive(selectedCourseForDetail.promotion) ? (
                    <>
                      <p className="modal-original-price">
                        Giá gốc:{" "}
                        <del>{formatVND(selectedCourseForDetail.price)}</del>
                      </p>
                      <p className="modal-discounted-price">
                        Giá ưu đãi:{" "}
                        <strong>
                          {formatVND(
                            getDiscountedPrice(
                              selectedCourseForDetail.price,
                              selectedCourseForDetail.promotion.discount_value
                            )
                          )}
                        </strong>{" "}
                        (-{selectedCourseForDetail.promotion.discount_value}%)
                      </p>
                      <p className="modal-promotion-info">
                        Khuyến mãi kết thúc vào:{" "}
                        {new Date(
                          selectedCourseForDetail.promotion.end_date
                        ).toLocaleDateString("vi-VN")}
                      </p>
                    </>
                  ) : (
                    <p className="modal-full-price">
                      Giá:{" "}
                      <strong>
                        {formatVND(selectedCourseForDetail.price)}
                      </strong>
                    </p>
                  )}
                </div>

                {selectedCourseForDetail.lessons &&
                  selectedCourseForDetail.lessons.length > 0 && (
                    <div className="modal-lessons-section">
                      <h3>
                        <i className="fas fa-book-open"></i> Nội dung khóa học:
                      </h3>
                      <ul>
                        {selectedCourseForDetail.lessons.map((lesson) => (
                          <li key={lesson.id}>
                            <i className="fas fa-circle-play"></i>{" "}
                            {lesson.title}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
              </div>
            </div>
            <div className="modal-footer">
              <button
                className="btn-add-cart"
                onClick={() => handleAddToCart(selectedCourseForDetail)}
                disabled={
                  !token || // Disable nếu chưa đăng nhập
                  !currentUserId || // Disable nếu chưa load user ID
                  !!selectedCourseForDetail.enrollments.find(
                    // Disable nếu có enrollment PENDING/COMPLETED
                    (enrollment) =>
                      enrollment.studentId === currentUserId &&
                      (enrollment.status === "PENDING" ||
                        enrollment.status === "COMPLETED")
                  )
                }
                style={{
                  cursor:
                    !token ||
                    !currentUserId ||
                    !!selectedCourseForDetail.enrollments.find(
                      (enrollment) =>
                        enrollment.studentId === currentUserId &&
                        (enrollment.status === "PENDING" ||
                          enrollment.status === "COMPLETED")
                    )
                      ? "not-allowed"
                      : "pointer",
                  opacity:
                    !token ||
                    !currentUserId ||
                    !!selectedCourseForDetail.enrollments.find(
                      (enrollment) =>
                        enrollment.studentId === currentUserId &&
                        (enrollment.status === "PENDING" ||
                          enrollment.status === "COMPLETED")
                    )
                      ? 0.6
                      : 1,
                }}
              >
                <i className="fas fa-cart-plus"></i>{" "}
                {!token
                  ? "Đăng nhập để mua"
                  : !currentUserId
                  ? "Đang tải..."
                  : !!selectedCourseForDetail.enrollments.find(
                      (enrollment) =>
                        enrollment.studentId === currentUserId &&
                        (enrollment.status === "PENDING" ||
                          enrollment.status === "COMPLETED")
                    )
                  ? "Không khả dụng"
                  : "Thêm giỏ hàng"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
