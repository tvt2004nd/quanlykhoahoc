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
  CANCELLED: "CANCELLED",
  // Thêm các trạng thái khác nếu có (ví dụ: "IN_CART" nếu bạn muốn)
};

const INITIAL_COMMENTS_TO_SHOW = 3; // Số bình luận gốc hiển thị ban đầu
const INITIAL_REPLIES_TO_SHOW = 2; // Số replies hiển thị ban đầu cho mỗi bình luận gốc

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
  const [currentUserEnrollmentStatuses, setCurrentUserEnrollmentStatuses] =
    useState({});

  // States mới cho Modal chi tiết khóa học
  const [showCourseDetailModal, setShowCourseDetailModal] = useState(false);
  const [selectedCourseForDetail, setSelectedCourseForDetail] = useState(null);

  // NEW: States để quản lý số lượng bình luận và tổng số bình luận trong modal
  const [commentsToShow, setCommentsToShow] = useState(
    INITIAL_COMMENTS_TO_SHOW
  ); // Mặc định hiển thị 3 bình luận gốc
  const [totalCommentsInModal, setTotalCommentsInModal] = useState(0); // Tổng số bình luận (gốc + replies)

  // NEW: State để quản lý số lượng replies hiển thị cho từng bình luận gốc
  const [expandedReplies, setExpandedReplies] = useState({}); // { commentId: numberOfRepliesToShow }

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

  const getUserEnrollmentStatusForCourse = useCallback((course) => {
    return course.userEnrollmentStatus || null;
  }, []);

  const getCanAddToCartStatus = useCallback(
    (course, isLoggedIn, fetchingUserId) => {
      if (!isLoggedIn || fetchingUserId) {
        return false;
      }

      const status = getUserEnrollmentStatusForCourse(course);

      return status === null || status === ENROLLMENT_STATUS.CANCELLED;
    },
    [getUserEnrollmentStatusForCourse]
  );

  const getAddToCartButtonText = useCallback(
    (isLoggedIn, fetchingUserId, userEnrollmentStatus) => {
      if (!isLoggedIn) return "Đăng nhập để mua";
      if (fetchingUserId) return "Đang tải...";
      if (userEnrollmentStatus === ENROLLMENT_STATUS.PENDING)
        return "Đang chờ duyệt";
      if (userEnrollmentStatus === ENROLLMENT_STATUS.COMPLETED)
        return "Đã hoàn thành";
      if (userEnrollmentStatus === ENROLLMENT_STATUS.CANCELLED)
        return "Thêm lại giỏ hàng";
      return "Thêm giỏ hàng";
    },
    []
  );

  // NEW: Hàm dùng để fetch average rating từ endpoint mới
  const fetchCourseAverageRating = useCallback(async (courseId) => {
    try {
      const ratingData = await apiFetch(`/general/average/rating/${courseId}`);
      // Backend trả về đã được làm tròn 1 chữ số thập phân, ép kiểu và đảm bảo format
      const avg = parseFloat(ratingData.averageRating);
      return isNaN(avg) ? "0.0" : avg.toFixed(1);
    } catch (error) {
      console.warn(
        `Không thể lấy số sao trung bình cho khóa học ${courseId}:`,
        error
      );
      return "0.0"; // Mặc định 0.0 nếu fetch lỗi
    }
  }, []);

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

  const fetchCurrentUserEnrollments = useCallback(
    async (userId) => {
      if (!token || !userId) {
        setCurrentUserEnrollmentStatuses({});
        return;
      }
      try {
        const allEnrollmentsResponse = await apiFetch("/student/enrollment", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!Array.isArray(allEnrollmentsResponse)) {
          console.error(
            "Dữ liệu trả về từ /student/enrollment không phải mảng."
          );
          setCurrentUserEnrollmentStatuses({});
          return;
        }

        const statusesMap = {};
        allEnrollmentsResponse.forEach((enroll) => {
          if (enroll.studentId === userId && enroll.courseId && enroll.status) {
            statusesMap[enroll.courseId] = enroll.status.toUpperCase();
          }
        });
        setCurrentUserEnrollmentStatuses(statusesMap);
      } catch (err) {
        console.error("Lỗi khi lấy đơn hàng của người dùng hiện tại:", err);
        setCurrentUserEnrollmentStatuses({});
      }
    },
    [token]
  );

  const fetchCourses = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      let currentEnrollmentMap = {};
      if (isLoggedIn && currentUserId) {
        const allEnrollmentsResponse = await apiFetch("/student/enrollment", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (Array.isArray(allEnrollmentsResponse)) {
          allEnrollmentsResponse.forEach((enroll) => {
            if (
              enroll.studentId === currentUserId &&
              enroll.courseId &&
              enroll.status
            ) {
              currentEnrollmentMap[enroll.courseId] =
                enroll.status.toUpperCase();
            }
          });
        }
        setCurrentUserEnrollmentStatuses(currentEnrollmentMap);
      } else {
        setCurrentUserEnrollmentStatuses({});
      }

      const data = await apiFetch("/student/course");

      const coursesWithDetails = await Promise.all(
        data.map(async (course) => {
          let teacherName = "Đang cập nhật";
          try {
            const teacherData = await apiFetch(
              `/student/course/teacher/${course.id}`
            );
            teacherName = teacherData.fullName;
          } catch (teacherError) {
            console.warn(
              `Không thể lấy thông tin giáo viên cho khóa học ID ${course.id}:`,
              teacherError
            );
          }

          const userEnrollmentStatus = currentEnrollmentMap[course.id] || null;

          // --- MODIFIED: Fetch average rating from backend ---
          const averageRating = await fetchCourseAverageRating(course.id);
          // --- END MODIFIED ---

          // --- Calculate comment count for card display (still based on comments array) ---
          let commentCount = 0;
          if (course.comments && course.comments.length > 0) {
            // Lọc comments để chỉ tính các comments gốc (top-level) cho commentCount
            const replyIdsForRating = new Set();
            course.comments.forEach((c) => {
              if (c.replies && c.replies.length > 0) {
                c.replies.forEach((r) => replyIdsForRating.add(r.id));
              }
            });
            const topLevelCommentsForRating = course.comments.filter(
              (c) => !replyIdsForRating.has(c.id)
            );

            // Tính commentCount: chỉ đếm các bình luận gốc có rating > 0
            commentCount = topLevelCommentsForRating.filter(
              (c) => c.rating > 0
            ).length;
          }
          // --- END MODIFICATION ---

          return {
            ...course,
            teacherName,
            userEnrollmentStatus,
            averageRating, // Use fetched average rating
            commentCount, // Use calculated comment count
          };
        })
      );

      setAllCourses(coursesWithDetails);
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
  }, [isLoggedIn, currentUserId, token, fetchCourseAverageRating]); // Thêm fetchCourseAverageRating làm dependency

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

      const userEnrollmentStatus = getUserEnrollmentStatusForCourse(course);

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
        return;
      }

      try {
        const enrollmentBody = {}; // Your actual enrollment body if any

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
        fetchCourses();
      } catch (error) {
        console.error("Lỗi khi thêm vào giỏ hàng:", error);
        let errorMessage = "Không thể thêm khóa học vào giỏ hàng.";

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
            errorMessage = error.message;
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

  const handleViewCourseDetails = useCallback(
    async (courseId) => {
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

        const userEnrollmentStatus =
          currentUserEnrollmentStatuses[courseId] || null;

        // --- MODIFIED: Fetch average rating from backend for modal ---
        const averageRating = await fetchCourseAverageRating(courseId);
        // --- END MODIFIED ---

        let commentCount = 0; // Số bình luận gốc (có rating > 0)
        let totalCommentsIncludingReplies = 0;
        let uniqueComments = []; // Chỉ chứa bình luận gốc
        const initialExpandedRepliesState = {};

        if (courseDetails.comments && courseDetails.comments.length > 0) {
          const replyIds = new Set();
          courseDetails.comments.forEach((comment) => {
            if (comment.replies && comment.replies.length > 0) {
              comment.replies.forEach((reply) => {
                replyIds.add(reply.id);
              });
            }
          });

          uniqueComments = courseDetails.comments.filter(
            (comment) => !replyIds.has(comment.id)
          );

          uniqueComments.forEach((comment) => {
            totalCommentsIncludingReplies++; // Bình luận gốc
            if (comment.replies) {
              totalCommentsIncludingReplies += comment.replies.length; // Thêm replies
              initialExpandedRepliesState[comment.id] = INITIAL_REPLIES_TO_SHOW; // Thiết lập số replies hiển thị ban đầu
            } else {
              initialExpandedRepliesState[comment.id] = 0;
            }
          });
          setTotalCommentsInModal(totalCommentsIncludingReplies);

          // Tính commentCount: chỉ đếm các bình luận gốc có rating > 0
          const commentsWithRating = uniqueComments.filter(
            (comment) => comment.rating > 0
          );
          commentCount = commentsWithRating.length; // Tổng số bình luận gốc có rating
        } else {
          setTotalCommentsInModal(0);
        }

        // Đặt lại số bình luận hiển thị về mặc định khi mở modal mới
        setCommentsToShow(INITIAL_COMMENTS_TO_SHOW);
        setExpandedReplies(initialExpandedRepliesState);

        setSelectedCourseForDetail({
          ...courseDetails,
          comments: uniqueComments, // Gán mảng bình luận đã lọc (chỉ bình luận gốc)
          teacherName,
          userEnrollmentStatus,
          averageRating, // Use fetched average rating
          commentCount,
        });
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
    },
    [currentUserEnrollmentStatuses, fetchCourseAverageRating] // Thêm dependency
  );

  const closeCourseDetailModal = useCallback(() => {
    setShowCourseDetailModal(false);
    setSelectedCourseForDetail(null);
    setCommentsToShow(INITIAL_COMMENTS_TO_SHOW); // Reset commentsToShow khi đóng modal
    setTotalCommentsInModal(0); // Reset totalCommentsInModal khi đóng modal
    setExpandedReplies({}); // Reset expandedReplies khi đóng modal
  }, []);

  const handleShowMoreReplies = useCallback(
    (commentId, currentCount, totalReplies) => {
      setExpandedReplies((prev) => ({
        ...prev,
        [commentId]: Math.min(
          currentCount + INITIAL_REPLIES_TO_SHOW,
          totalReplies
        ),
      }));
    },
    []
  );

  // --- EFFECTS ---

  useEffect(() => {
    if (isLoggedIn) {
      fetchCurrentUserId();
    } else {
      setCurrentUserId(null);
      setIsFetchingUserId(false);
      setCurrentUserEnrollmentStatuses({});
    }
  }, [isLoggedIn, fetchCurrentUserId]);

  useEffect(() => {
    if (isLoggedIn && currentUserId) {
      fetchCurrentUserEnrollments(currentUserId);
    } else {
      setCurrentUserEnrollmentStatuses({});
    }
  }, [isLoggedIn, currentUserId, fetchCurrentUserEnrollments]);

  useEffect(() => {
    if (!isFetchingUserId) {
      fetchCourses();
    }
  }, [isFetchingUserId, fetchCourses]); // fetchCourses is a dependency, as it's a useCallback

  // MODIFIED: Original applyFiltersAndSearch useCallback removed, its logic moved here
  useEffect(() => {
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
      // Important: If you want to reset invalid price range, do it here.
      // For now, it proceeds by effectively ignoring the invalid price filter.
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

  // --- RENDER LOGIC ---
  if (isLoading) {
    return (
      <div className="student-homaepage-loading-container">
        <i className="fas fa-spinner fa-spin fa-3x"></i>
        <p>Đang tải khóa học...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="student-homaepage-error-message">Error: {error}</div>
    );
  }

  return (
    <div className="student-homaepage-container">
      <header className="student-homaepage-hero-section">
        <div className="student-homaepage-hero-content">
          <h1 className="student-homaepage-hero-title">
            Khám phá tri thức mới mỗi ngày
          </h1>
          <p className="student-homaepage-hero-subtitle">
            Hàng ngàn khóa học chất lượng cao đang chờ đón bạn.
          </p>
          <div className="student-homaepage-search-bar animated-input">
            <input
              type="text"
              placeholder="Tìm kiếm khóa học hoặc giáo viên..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Tìm kiếm khóa học hoặc giáo viên"
            />
            <i className="fas fa-search student-homaepage-search-icon"></i>
          </div>
        </div>
      </header>

      <main className="student-homaepage-main-content">
        <aside className="student-homaepage-sidebar">
          <h2>
            <i className="fas fa-filter"></i> Bộ lọc
          </h2>
          <div className="student-homaepage-filter-group">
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

          <div className="student-homaepage-filter-group">
            <h3>Giá (VND)</h3>
            <div className="student-homaepage-price-range-inputs">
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
            className="student-homaepage-reset-filters-btn"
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

        <section className="student-homaepage-course-listing">
          {filteredCourses.length === 0 ? (
            <div className="student-homaepage-no-results">
              <i className="fas fa-exclamation-circle fa-4x"></i>
              <p>Không tìm thấy khóa học nào phù hợp với tiêu chí của bạn.</p>
            </div>
          ) : (
            <div className="student-homaepage-course-grid">
              {filteredCourses.map((course) => {
                const activePromotion = isPromotionActive(course.promotion);
                const discountedPrice = activePromotion
                  ? getDiscountedPrice(
                      course.price,
                      course.promotion.discount_value
                    )
                  : null;

                const userEnrollmentStatus =
                  getUserEnrollmentStatusForCourse(course);

                const canAddToCart = getCanAddToCartStatus(
                  course,
                  isLoggedIn,
                  isFetchingUserId
                );

                return (
                  <div
                    key={course.id}
                    className="student-homaepage-course-card animated-card"
                  >
                    <div className="student-homaepage-course-card-header">
                      {userEnrollmentStatus === ENROLLMENT_STATUS.PENDING && (
                        <div className="student-homaepage-course-status-badge pending">
                          <i className="fas fa-hourglass-half"></i> Chờ duyệt
                        </div>
                      )}
                      {userEnrollmentStatus === ENROLLMENT_STATUS.COMPLETED && (
                        <div className="student-homaepage-course-status-badge completed">
                          <i className="fas fa-check-circle"></i> Đã hoàn thành
                        </div>
                      )}

                      <div className="student-homaepage-ratings-info">
                        <span className="student-homaepage-rating-star">★</span>
                        <span className="student-homaepage-rating-value">
                          {/* Dùng averageRating đã fetch từ backend */}
                          {course.averageRating || "0.0"}
                        </span>
                        <span className="student-homaepage-rating-count">
                          ({course.commentCount}{" "}
                          {course.commentCount === 1
                            ? " đánh giá"
                            : " đánh giá"}
                          )
                        </span>
                      </div>
                    </div>

                    {activePromotion && (
                      <div className="student-homaepage-discount-badge">
                        -{course.promotion.discount_value}%
                      </div>
                    )}

                    <div className="student-homaepage-course-image-wrapper">
                      {course.image ? (
                        <img
                          src={`http://localhost:8080/uploads/${course.image}`}
                          alt={course.name}
                          className="student-homaepage-course-card-image"
                        />
                      ) : (
                        <div className="student-homaepage-no-image-placeholder">
                          <i className="fas fa-image"></i>
                          <span>Không có ảnh</span>
                        </div>
                      )}
                    </div>
                    <div className="student-homaepage-course-card-content">
                      <h4 className="student-homaepage-course-title">
                        {course.name}
                      </h4>
                      <p className="student-homaepage-course-teacher">
                        Giáo viên:{" "}
                        <strong>{course.teacherName || "Đang cập nhật"}</strong>
                      </p>
                      <div className="student-homaepage-course-price-info">
                        {activePromotion ? (
                          <>
                            <p className="student-homaepage-original-price">
                              <del>{formatVND(course.price)}</del>
                            </p>
                            <p className="student-homaepage-discounted-price">
                              <strong>{formatVND(discountedPrice)}</strong>
                            </p>
                            <p className="student-homaepage-promotion-end-date">
                              <i className="fas fa-clock"></i> Kết thúc:{" "}
                              {new Date(
                                course.promotion.end_date
                              ).toLocaleDateString("vi-VN")}
                            </p>
                          </>
                        ) : (
                          <p className="student-homaepage-full-price">
                            <strong>{formatVND(course.price)}</strong>
                          </p>
                        )}
                      </div>
                      <div className="student-homaepage-course-actions">
                        <button
                          className="student-homaepage-btn-view-details"
                          onClick={() => handleViewCourseDetails(course.id)}
                        >
                          <i className="fas fa-info-circle"></i> Chi tiết
                        </button>
                        <button
                          className="student-homaepage-btn-add-cart"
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
        <div
          className="student-homaepage-modal-overlay"
          onClick={closeCourseDetailModal}
        >
          <div
            className="student-homaepage-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="student-homaepage-modal-close-btn"
              onClick={closeCourseDetailModal}
              aria-label="Đóng chi tiết khóa học"
            >
              &times;
            </button>
            <div className="student-homaepage-modal-header">
              <h2 className="student-homaepage-modal-title">
                {selectedCourseForDetail.name}
              </h2>
            </div>
            <div className="student-homaepage-modal-body">
              <div className="student-homaepage-modal-image-wrapper">
                {selectedCourseForDetail.image ? (
                  <img
                    src={`http://localhost:8080/uploads/${selectedCourseForDetail.image}`}
                    alt={selectedCourseForDetail.name}
                    className="student-homaepage-modal-course-image"
                  />
                ) : (
                  <div className="student-homaepage-no-image-placeholder-modal">
                    <i className="fas fa-image fa-3x"></i>
                    <span>Không có ảnh</span>
                  </div>
                )}
              </div>

              <div className="student-homaepage-modal-details">
                <p>
                  <strong>Giáo viên:</strong>{" "}
                  {selectedCourseForDetail.teacherName || "Đang cập nhật"}
                </p>
                <p>
                  <strong>Thể loại:</strong> {selectedCourseForDetail.category}
                </p>

                {(() => {
                  const modalUserEnrollmentStatus =
                    selectedCourseForDetail.userEnrollmentStatus;
                  if (modalUserEnrollmentStatus === ENROLLMENT_STATUS.PENDING) {
                    return (
                      <p className="student-homaepage-modal-user-enrollment-status">
                        <strong>Trạng thái đăng ký của bạn:</strong>{" "}
                        <span className="status-pending">Đang chờ duyệt</span>
                      </p>
                    );
                  }
                  if (
                    modalUserEnrollmentStatus === ENROLLMENT_STATUS.COMPLETED
                  ) {
                    return (
                      <p className="student-homaepage-modal-user-enrollment-status">
                        <strong>Trạng thái đăng ký của bạn:</strong>{" "}
                        <span className="status-completed">Đã hoàn thành</span>
                      </p>
                    );
                  }
                  return null;
                })()}

                <p className="student-homaepage-modal-description">
                  <strong>Mô tả:</strong> {selectedCourseForDetail.description}
                </p>

                <div className="student-homaepage-modal-price-section">
                  {isPromotionActive(selectedCourseForDetail.promotion) ? (
                    <>
                      <p className="student-homaepage-modal-original-price">
                        Giá gốc:{" "}
                        <del>{formatVND(selectedCourseForDetail.price)}</del>
                      </p>
                      <p className="student-homaepage-modal-discounted-price">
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
                      <p className="student-homaepage-modal-promotion-info">
                        Khuyến mãi kết thúc vào:{" "}
                        {new Date(
                          selectedCourseForDetail.promotion.end_date
                        ).toLocaleDateString("vi-VN")}
                      </p>
                    </>
                  ) : (
                    <p className="student-homaepage-modal-full-price">
                      Giá:{" "}
                      <strong>
                        {formatVND(selectedCourseForDetail.price)}
                      </strong>
                    </p>
                  )}
                </div>

                {/* UPDATED: Display overall rating section in modal with half stars */}
                {(selectedCourseForDetail.averageRating > 0 ||
                  selectedCourseForDetail.commentCount > 0) && (
                  <div className="student-homaepage-modal-overall-rating-section">
                    <h3>
                      <i className="fas fa-star"></i> Đánh giá khóa học
                    </h3>
                    <div className="student-homaepage-overall-rating-summary">
                      <span className="student-homaepage-overall-rating-value">
                        {/* Dùng averageRating đã fetch từ backend */}
                        {selectedCourseForDetail.averageRating || "0.0"}
                      </span>
                      <span className="student-homaepage-overall-rating-stars">
                        {Array.from({ length: 5 }, (_, i) => {
                          const rating = parseFloat(
                            selectedCourseForDetail.averageRating
                          );
                          const floorRating = Math.floor(rating);
                          const isHalfStar =
                            rating - floorRating >= 0.5 && i === floorRating;
                          const isFullStar = i < floorRating;

                          let starClass = "far fa-star"; // Default: empty star
                          if (isFullStar) {
                            starClass = "fas fa-star filled"; // Full star
                          } else if (isHalfStar) {
                            starClass = "fas fa-star-half-alt filled"; // Half star
                          }
                          return (
                            <i
                              key={i}
                              className={starClass}
                              // Bạn có thể giữ lớp 'filled' nếu muốn có màu vàng cho sao nửa
                              // hoặc tạo một lớp CSS riêng cho sao nửa nếu muốn màu khác
                            ></i>
                          );
                        })}
                      </span>
                      <span className="student-homaepage-overall-comment-count">
                        ({selectedCourseForDetail.commentCount}{" "}
                        {selectedCourseForDetail.commentCount === 1
                          ? " đánh giá"
                          : " đánh giá"}
                        )
                      </span>
                    </div>
                  </div>
                )}

                {/* MODIFIED: Display all comments section in modal with replies and "Show More" and half stars */}
                {selectedCourseForDetail.comments &&
                  selectedCourseForDetail.comments.length > 0 && (
                    <div className="student-homaepage-modal-comments-section">
                      <h3>
                        <i className="fas fa-comments"></i> Bình luận (
                        {totalCommentsInModal})
                      </h3>
                      <ul className="student-homaepage-comment-list">
                        {selectedCourseForDetail.comments
                          .slice(0, commentsToShow) // Chỉ hiển thị số lượng bình luận đã chọn
                          .map((comment) => {
                            const currentRepliesToShow =
                              expandedReplies[comment.id] ||
                              INITIAL_REPLIES_TO_SHOW;
                            const hasMoreReplies =
                              comment.replies &&
                              comment.replies.length > currentRepliesToShow;

                            return (
                              <li
                                key={comment.id}
                                className="student-homaepage-comment-item"
                              >
                                <div className="student-homaepage-comment-header">
                                  <span className="student-homaepage-comment-user">
                                    {comment.user
                                      ? comment.user.name
                                      : "Người dùng ẩn danh"}
                                  </span>
                                  {/* Chỉ hiển thị rating cho bình luận gốc nếu có */}
                                  {comment.rating > 0 && (
                                    <span className="student-homaepage-comment-rating">
                                      {Array.from({ length: 5 }, (_, i) => {
                                        const rating = parseFloat(
                                          comment.rating
                                        );
                                        const floorRating = Math.floor(rating);
                                        const isHalfStar =
                                          rating - floorRating >= 0.5 &&
                                          i === floorRating;
                                        const isFullStar = i < floorRating;

                                        let starClass = "far fa-star"; // Default: empty star
                                        if (isFullStar) {
                                          starClass = "fas fa-star filled"; // Full star
                                        } else if (isHalfStar) {
                                          starClass =
                                            "fas fa-star-half-alt filled"; // Half star
                                        }
                                        return (
                                          <i key={i} className={starClass}></i>
                                        );
                                      })}
                                    </span>
                                  )}
                                </div>
                                <p className="student-homaepage-comment-content">
                                  {comment.content}
                                </p>
                                <span className="student-homaepage-comment-date">
                                  {new Date(comment.date).toLocaleDateString(
                                    "vi-VN"
                                  )}
                                </span>

                                {/* Hiển thị replies nếu có */}
                                {comment.replies &&
                                  comment.replies.length > 0 && (
                                    <div className="student-homaepage-replies-wrapper">
                                      <ul className="student-homaepage-reply-list">
                                        {comment.replies
                                          .slice(0, currentRepliesToShow)
                                          .map((reply) => (
                                            <li
                                              key={reply.id}
                                              className="student-homaepage-reply-item"
                                            >
                                              <div className="student-homaepage-reply-header">
                                                <span className="student-homaepage-reply-user">
                                                  {reply.user
                                                    ? reply.user.name
                                                    : "Người dùng ẩn danh"}{" "}
                                                  <i className="fas fa-reply fa-xs"></i>
                                                </span>
                                              </div>
                                              <p className="student-homaepage-reply-content">
                                                {reply.content}
                                              </p>
                                              <span className="student-homaepage-reply-date">
                                                {new Date(
                                                  reply.date
                                                ).toLocaleDateString("vi-VN")}
                                              </span>
                                            </li>
                                          ))}
                                      </ul>
                                      {hasMoreReplies && (
                                        <button
                                          className="student-homaepage-btn-show-more-replies"
                                          onClick={() =>
                                            handleShowMoreReplies(
                                              comment.id,
                                              currentRepliesToShow,
                                              comment.replies.length
                                            )
                                          }
                                        >
                                          Hiển thị thêm{" "}
                                          {comment.replies.length -
                                            currentRepliesToShow}{" "}
                                          trả lời
                                        </button>
                                      )}
                                    </div>
                                  )}
                              </li>
                            );
                          })}
                      </ul>

                      {/* Nút "Hiển thị thêm bình luận gốc" */}
                      {selectedCourseForDetail.comments.length >
                        commentsToShow && (
                        <button
                          className="student-homaepage-btn-show-more-comments"
                          onClick={() =>
                            setCommentsToShow(
                              (prev) => prev + INITIAL_COMMENTS_TO_SHOW
                            )
                          } // Tăng thêm 3 bình luận gốc mỗi lần
                        >
                          Hiển thị thêm bình luận (
                          {selectedCourseForDetail.comments.length -
                            commentsToShow}{" "}
                          còn lại)
                        </button>
                      )}
                    </div>
                  )}

                {selectedCourseForDetail.lessons &&
                  selectedCourseForDetail.lessons.length > 0 && (
                    <div className="student-homaepage-modal-lessons-section">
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
            <div className="student-homaepage-modal-footer">
              {(() => {
                const modalUserEnrollmentStatus =
                  selectedCourseForDetail.userEnrollmentStatus;
                const canAddToCartForModal = getCanAddToCartStatus(
                  selectedCourseForDetail,
                  isLoggedIn,
                  isFetchingUserId
                );

                return (
                  <button
                    className="student-homaepage-btn-add-cart"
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
