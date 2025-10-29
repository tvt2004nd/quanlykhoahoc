import React, { useEffect, useState } from "react";
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./HomePage.css";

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

  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    applyFiltersAndSearch();
  }, [searchTerm, selectedCategory, minPrice, maxPrice, allCourses]);

  const fetchCourses = async () => {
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

    try {
      // Backend expects an Enrollments object in the body
      // We'll send an empty object, as the backend service will set
      // course, user, status, and date.
      const enrollmentBody = {};

      const response = await apiFetch(
        `/student/create/enrollment/course/${course.id}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(enrollmentBody), // <--- SEND THE BODY
        }
      );

      // Assuming apiFetch throws an error for non-ok responses
      Swal.fire({
        title: "Thành công!",
        text: `Đã thêm "${course.name}" vào giỏ hàng của bạn.`,
        icon: "success",
        confirmButtonColor: "#5624d0",
        timer: 2000,
      });
      window.dispatchEvent(new Event("cartUpdated"));
    } catch (error) {
      console.error("Lỗi khi thêm vào giỏ hàng:", error);
      let errorMessage =
        error.message || "Không thể thêm khóa học vào giỏ hàng.";
      // You can parse error messages from backend more specifically if needed
      Swal.fire({
        title: "Lỗi!",
        text: errorMessage,
        icon: "error",
        confirmButtonColor: "#e63757",
      });
    }
  };

  const handleBuyCourse = async (course) => {
    if (!token) {
      Swal.fire({
        title: "Bạn chưa đăng nhập!",
        text: "Vui lòng đăng nhập để mua khóa học.",
        icon: "warning",
        confirmButtonColor: "#5624d0",
      }).then(() => {
        navigate("/login");
      });
      return;
    }

    try {
      // Send an empty enrollment object in the body
      const enrollmentBody = {};

      await apiFetch(`/student/create/enrollment/course/${course.id}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(enrollmentBody), // <--- SEND THE BODY
      });
      Swal.fire({
        title: "Đã thêm vào giỏ!",
        text: `"${course.name}" đã được thêm vào giỏ hàng. Bạn sẽ được chuyển đến trang giỏ hàng để thanh toán.`,
        icon: "success",
        confirmButtonColor: "#5624d0",
        timer: 3000,
      });
      window.dispatchEvent(new Event("cartUpdated"));
      navigate(`/student/cart`);
    } catch (error) {
      console.error("Lỗi khi mua khóa học:", error);
      let errorMessage =
        error.message || "Không thể mua khóa học ngay lập tức.";
      Swal.fire({
        title: "Lỗi!",
        text: errorMessage,
        icon: "error",
        confirmButtonColor: "#e63757",
      });
    }
  };

  const handleViewCourseDetails = (courseId) => {
    navigate(`/student/course/${courseId}`);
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
                        >
                          <i className="fas fa-cart-plus"></i> Thêm giỏ hàng
                        </button>
                        <button
                          className="btn-buy-now"
                          onClick={() => handleBuyCourse(course)}
                        >
                          <i className="fas fa-dollar-sign"></i> Mua ngay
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
    </div>
  );
}
