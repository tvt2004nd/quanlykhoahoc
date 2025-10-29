import React, { useEffect, useState, useCallback, useMemo } from "react";
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./HomePage.css"; // Đảm bảo CSS được import

// --- HẰNG SỐ ---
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

const ENROLLMENT_STATUS = {
  PENDING: "PENDING",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED", // Thêm trạng thái này
  // Thêm các trạng thái khác nếu có (ví dụ: "IN_CART" nếu bạn muốn)
};

export default function HomePage() {
  const [allCourses, setAllCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [isFetchingUserId, setIsFetchingUserId] = useState(false);

  // States mới cho Modal chi tiết khóa học
  const [showCourseDetailModal, setShowCourseDetailModal] = useState(false);
  const [selectedCourseForDetail, setSelectedCourseForDetail] = useState(null);

  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const isLoggedIn = useMemo(() => !!token, [token]);

  // --- HELPER FUNCTIONS (Sử dụng useCallback để đảm bảo ổn định và tối ưu re-render) ---

  const formatVND = useCallback((price) => {
    if (price == null) return "N/A";
    const numPrice = parseFloat(price);
    if (isNaN(numPrice)) return "N/A";
    return numPrice.toLocaleString("vi-VN", {
      style: "currency",
      currency: "VND",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  }, []);

  const getDiscountedPrice = useCallback((originalPrice, discountValue) => {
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
  }, []);

  const isPromotionActive = useCallback((promotion) => {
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
  }, []);

  const getActualCoursePrice = useCallback(
    (course) => {
      const activePromotion = isPromotionActive(course.promotion);
      if (activePromotion) {
        return parseFloat(
          getDiscountedPrice(course.price, course.promotion.discount_value)
        );
      }
      return parseFloat(course.price);
    },
    [isPromotionActive, getDiscountedPrice]
  );

  // Hàm mới: Lấy trạng thái đăng ký của người dùng hiện tại cho một khóa học cụ thể
  const getUserEnrollmentStatusForCourse = useCallback((course, userId) => {
    if (!userId || !course.enrollments) {
      return null; // Chưa có thông tin người dùng hoặc khóa học không có enrollments
    }

    const userEnrollment = course.enrollments.find(
      (enrollment) => enrollment.studentId === userId
    );

    return userEnrollment ? userEnrollment.status : null;
  }, []);

  // Helper function để xác định xem khóa học có thể thêm vào giỏ hàng không
  const getCanAddToCartStatus = useCallback(
    (course, userId, isLoggedIn, fetchingUserId) => {
      if (!isLoggedIn || !userId || fetchingUserId) {
        return false; // Chưa đăng nhập, user ID chưa tải, hoặc đang tải user ID
      }

      const status = getUserEnrollmentStatusForCourse(course, userId);

      // Có thể thêm vào giỏ hàng nếu không có enrollment nào hoặc enrollment đã bị CANCELLED
      return (
        status === null || status === ENROLLMENT_STATUS.CANCELLED // Có thể thêm các trạng thái khác nếu muốn cho phép mua lại
      );
    },
    [getUserEnrollmentStatusForCourse]
  );

  // Helper function để lấy văn bản hiển thị trên nút "Thêm giỏ hàng"
  const getAddToCartButtonText = useCallback(
    (isLoggedIn, fetchingUserId, userEnrollmentStatus) => {
      if (!isLoggedIn) return "Đăng nhập để mua";
      if (fetchingUserId) return "Đang tải...";
      if (userEnrollmentStatus === ENROLLMENT_STATUS.PENDING)
        return "Đang chờ duyệt";
      if (userEnrollmentStatus === ENROLLMENT_STATUS.COMPLETED)
        return "Đã hoàn thành";
      if (userEnrollmentStatus === ENROLLMENT_STATUS.CANCELLED)
        return "Thêm lại giỏ hàng"; // Hoặc "Đăng ký lại"
      return "Thêm giỏ hàng";
    },
    []
  );

  // Hàm để lấy ID của người dùng hiện tại
  const fetchCurrentUserId = useCallback(async () => {
    setIsFetchingUserId(true);
    try {
      const userData = await apiFetch("/student/profile", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setCurrentUserId(userData.id);
    } catch (err) {
      console.error("Lỗi khi lấy ID người dùng hiện tại:", err);
      setCurrentUserId(null);
    } finally {
      setIsFetchingUserId(false);
    }
  }, [token]);

  // Hàm để fetch danh sách các khóa học
  const fetchCourses = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await apiFetch("/student/course");

      const coursesWithTeachers = await Promise.all(
        data.map(async (course) => {
          try {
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
  }, []);

  // Hàm để áp dụng bộ lọc và tìm kiếm
  const applyFiltersAndSearch = useCallback(() => {
    let tempCourses = [...allCourses];

    // Lọc theo tìm kiếm
    if (searchTerm) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      tempCourses = tempCourses.filter(
        (course) =>
          course.name.toLowerCase().includes(lowerCaseSearchTerm) ||
          (course.teacherName &&
            course.teacherName.toLowerCase().includes(lowerCaseSearchTerm))
      );
    }

    // Lọc theo thể loại
    if (selectedCategory !== "all") {
      tempCourses = tempCourses.filter(
        (course) => course.category === selectedCategory
      );
    }

    // Lọc theo giá
    const numMinPrice = parseFloat(minPrice);
    const numMaxPrice = parseFloat(maxPrice);

    if (
      !isNaN(numMinPrice) &&
      !isNaN(numMaxPrice) &&
      numMaxPrice < numMinPrice
    ) {
      Swal.fire({
        title: "Cảnh báo!",
        text: "Giá tối đa không thể nhỏ hơn giá tối thiểu. Đang bỏ qua bộ lọc giá.",
        icon: "warning",
        confirmButtonColor: "#e63757",
      });
    } else {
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
    }

    setFilteredCourses(tempCourses);
  }, [
    searchTerm,
    selectedCategory,
    minPrice,
    maxPrice,
    allCourses,
    getActualCoursePrice,
  ]);

  // Hàm xử lý khi thêm khóa học vào giỏ hàng
  const handleAddToCart = useCallback(
    async (course) => {
      if (!isLoggedIn) {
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

      if (isFetchingUserId) {
        Swal.fire({
          title: "Thông báo!",
          text: "Đang tải thông tin người dùng, vui lòng thử lại sau giây lát.",
          icon: "info",
          confirmButtonColor: "#5624d0",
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

      // --- LOGIC HIỂN THỊ THÔNG BÁO THÂN THIỆN TRƯỚC KHI GỌI API (Frontend Check) ---
      const userEnrollmentStatus = getUserEnrollmentStatusForCourse(
        course,
        currentUserId
      );

      if (
        userEnrollmentStatus === ENROLLMENT_STATUS.PENDING ||
        userEnrollmentStatus === ENROLLMENT_STATUS.COMPLETED
      ) {
        let message = "";
        if (userEnrollmentStatus === ENROLLMENT_STATUS.PENDING) {
          message =
            "Bạn đã đăng ký khóa học này và đang chờ duyệt. Không thể thêm vào giỏ hàng.";
        } else if (userEnrollmentStatus === ENROLLMENT_STATUS.COMPLETED) {
          message =
            "Bạn đã hoàn thành khóa học này. Không thể thêm vào giỏ hàng.";
        }

        Swal.fire({
          title: "Không thể thêm!",
          text: message,
          icon: "info",
          confirmButtonColor: "#e63757",
        });
        return; // Dừng xử lý, không gọi API nếu đã có enrollment ở frontend
      }
      // --- KẾT THÚC LOGIC HIỂN THỊ THÔNG BÁO THÂN THIỆN ---

      try {
        const enrollmentBody = {}; // Enrollment body có thể cần chứa thêm thông tin tùy thuộc vào API của bạn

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
        let errorMessage = "Không thể thêm khóa học vào giỏ hàng.";

        // `apiFetch` sẽ ném ra lỗi với `error.message` chứa thông báo từ backend.
        if (error && error.message) {
          if (
            error.message.includes(
              "Bạn đã đăng ký khóa học này hoặc đã thêm vào giỏ hàng."
            )
          ) {
            errorMessage =
              "Bạn đã đăng ký khóa học này hoặc đã thêm vào giỏ hàng. Không thể thêm lần nữa.";
          } else if (error.message.includes("Không tìm thấy khóa học")) {
            errorMessage = "Khóa học không tồn tại. Vui lòng thử lại.";
          } else {
            errorMessage = error.message; // Fallback cho các lỗi khác từ backend
          }
        }

        Swal.fire({
          title: "Lỗi!",
          text: errorMessage,
          icon: "error",
          confirmButtonColor: "#e63757",
        });
      }
    },
    [
      isLoggedIn,
      isFetchingUserId,
      currentUserId,
      token,
      fetchCourses,
      navigate,
      getUserEnrollmentStatusForCourse,
    ]
  );

  // Hàm xử lý khi xem chi tiết khóa học
  const handleViewCourseDetails = useCallback(async (courseId) => {
    try {
      const courseDetails = await apiFetch(`/student/course/${courseId}`);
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
  }, []);

  // Hàm đóng modal chi tiết khóa học
  const closeCourseDetailModal = useCallback(() => {
    setShowCourseDetailModal(false);
    setSelectedCourseForDetail(null);
  }, []);

  // --- EFFECTS ---

  // Effect để fetch khóa học và user ID khi component mount hoặc token thay đổi
  useEffect(() => {
    fetchCourses();
    if (isLoggedIn) {
      fetchCurrentUserId();
    } else {
      setCurrentUserId(null);
      setIsFetchingUserId(false);
    }
  }, [isLoggedIn, fetchCourses, fetchCurrentUserId]);

  // Effect để áp dụng bộ lọc và tìm kiếm khi các dependencies thay đổi
  useEffect(() => {
    applyFiltersAndSearch();
  }, [applyFiltersAndSearch]);

  // --- RENDER LOGIC ---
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
              aria-label="Tìm kiếm khóa học hoặc giáo viên"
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
              aria-label="Chọn thể loại khóa học"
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
                aria-label="Giá tối thiểu"
              />
              <span>-</span>
              <input
                type="number"
                placeholder="Đến"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                min="0"
                aria-label="Giá tối đa"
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
            aria-label="Đặt lại tất cả bộ lọc"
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

                // Lấy trạng thái đăng ký của người dùng hiện tại cho khóa học này
                const userEnrollmentStatus = getUserEnrollmentStatusForCourse(
                  course,
                  currentUserId
                );

                // Kiểm tra xem có thể thêm vào giỏ hàng không
                const canAddToCart = getCanAddToCartStatus(
                  course,
                  currentUserId,
                  isLoggedIn,
                  isFetchingUserId
                );

                return (
                  <div key={course.id} className="course-card animated-card">
                    <div className="course-card-header">
                      {/* Hiển thị badge trạng thái đăng ký của người dùng */}
                      {userEnrollmentStatus === ENROLLMENT_STATUS.PENDING && (
                        <div className="course-status-badge pending">
                          <i className="fas fa-hourglass-half"></i> Chờ duyệt
                        </div>
                      )}
                      {userEnrollmentStatus === ENROLLMENT_STATUS.COMPLETED && (
                        <div className="course-status-badge completed">
                          <i className="fas fa-check-circle"></i> Đã hoàn thành
                        </div>
                      )}
                      {/* Bạn có thể thêm badge cho CANCELLED nếu muốn */}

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
                      <h4 className="course-title">{course.name}</h4>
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
                          disabled={!canAddToCart && isLoggedIn}
                          style={{
                            cursor:
                              canAddToCart || !isLoggedIn
                                ? "pointer"
                                : "not-allowed",
                            opacity: canAddToCart || !isLoggedIn ? 1 : 0.6,
                          }}
                        >
                          <i className="fas fa-cart-plus"></i>{" "}
                          {getAddToCartButtonText(
                            isLoggedIn,
                            isFetchingUserId,
                            userEnrollmentStatus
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

      {/* Course Detail Modal */}
      {showCourseDetailModal && selectedCourseForDetail && (
        <div className="modal-overlay" onClick={closeCourseDetailModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button
              className="modal-close-btn"
              onClick={closeCourseDetailModal}
              aria-label="Đóng chi tiết khóa học"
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
                {(() => {
                  const modalUserEnrollmentStatus =
                    getUserEnrollmentStatusForCourse(
                      selectedCourseForDetail,
                      currentUserId
                    );
                  if (modalUserEnrollmentStatus === ENROLLMENT_STATUS.PENDING) {
                    return (
                      <p className="modal-user-enrollment-status">
                        <strong>Trạng thái đăng ký của bạn:</strong>{" "}
                        <span className="status-pending">Đang chờ duyệt</span>
                      </p>
                    );
                  }
                  if (
                    modalUserEnrollmentStatus === ENROLLMENT_STATUS.COMPLETED
                  ) {
                    return (
                      <p className="modal-user-enrollment-status">
                        <strong>Trạng thái đăng ký của bạn:</strong>{" "}
                        <span className="status-completed">Đã hoàn thành</span>
                      </p>
                    );
                  }
                  return null;
                })()}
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
                        (-
                        {selectedCourseForDetail.promotion.discount_value}%)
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
              {/* Logic cho nút "Thêm giỏ hàng" trong modal */}
              {(() => {
                const modalUserEnrollmentStatus =
                  getUserEnrollmentStatusForCourse(
                    selectedCourseForDetail,
                    currentUserId
                  );
                const canAddToCartForModal = getCanAddToCartStatus(
                  selectedCourseForDetail,
                  currentUserId,
                  isLoggedIn,
                  isFetchingUserId
                );

                return (
                  <button
                    className="btn-add-cart"
                    onClick={() => handleAddToCart(selectedCourseForDetail)}
                    disabled={!canAddToCartForModal && isLoggedIn}
                    style={{
                      cursor:
                        canAddToCartForModal || !isLoggedIn
                          ? "pointer"
                          : "not-allowed",
                      opacity: canAddToCartForModal || !isLoggedIn ? 1 : 0.6,
                    }}
                  >
                    <i className="fas fa-cart-plus"></i>{" "}
                    {getAddToCartButtonText(
                      isLoggedIn,
                      isFetchingUserId,
                      modalUserEnrollmentStatus
                    )}
                  </button>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
