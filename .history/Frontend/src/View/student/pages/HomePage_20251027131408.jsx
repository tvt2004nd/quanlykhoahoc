import React, { useEffect, useState, useCallback, useMemo } from "react";
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./HomePage.css";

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
const ALL_CATEGORIES = [
  { value: "all", label: "Tất cả" },
  ...COURSE_TYPES_OPTIONS,
];

const ENROLLMENT_STATUS = {
  PENDING: "PENDING",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
};

const INITIAL_COMMENTS_TO_SHOW = 3;
const INITIAL_REPLIES_TO_SHOW = 2;
const COURSES_PER_PAGE = 12; // Số khóa học mỗi trang cho phần tìm kiếm/lọc
const FEATURED_COURSE_DISPLAY_LIMIT = 6; // Giới hạn hiển thị cho các mục nổi bật

// --- DỮ LIỆU GIẢ LẬP MỚI ---
const MOCK_STATS = [
  { icon: "fa-graduation-cap", count: "50,000+", label: "Học viên hài lòng" },
  { icon: "fa-book-open", count: "1,200+", label: "Khóa học chất lượng" },
  {
    icon: "fa-chalkboard-teacher",
    count: "80+",
    label: "Giảng viên chuyên môn",
  },
  { icon: "fa-medal", count: "98%", label: "Tỉ lệ hoàn thành" },
];

const MOCK_PARTNERS = [
  { name: "Google", logo: "fa-google" },
  { name: "Microsoft", logo: "fa-microsoft" },
  { name: "Apple", logo: "fa-apple-alt" },
  { name: "Amazon (AWS)", logo: "fa-aws" },
  { name: "FPT Software", logo: "fa-laptop-code" },
  { name: "Viettel Academy", logo: "fa-broadcast-tower" },
];

// --- COMPONENTS TÁI SỬ DỤNG VÀ MỚI ---

// Component cho Carousel Item
const CourseCarouselItem = ({ course, formatVND }) => {
  const activePromotion =
    course.promotion && course.promotion.discount_value > 0;
  const discountedPrice = activePromotion
    ? course.price * (1 - course.promotion.discount_value / 100)
    : null;

  return (
    <div className="student-homaepage-carousel-item">
      <div className="student-homaepage-carousel-image-wrapper">
        {course.image ? (
          <img
            src={`http://localhost:8080/uploads/${course.image}`}
            alt={course.name}
            className="student-homaepage-carousel-card-image"
          />
        ) : (
          <div className="student-homaepage-no-image-placeholder-carousel">
            <i className="fas fa-image"></i>
            <span>Không có ảnh</span>
          </div>
        )}
        <div className="student-homaepage-carousel-title-overlay">
          {course.name}
        </div>
      </div>
      <div className="student-homaepage-carousel-price-info">
        {activePromotion ? (
          <>
            <span className="student-homaepage-carousel-original-price">
              <del>{formatVND(course.price)}</del>
            </span>
            <span className="student-homaepage-carousel-discounted-price">
              {formatVND(discountedPrice)}
            </span>
          </>
        ) : (
          <span className="student-homaepage-carousel-full-price">
            {formatVND(course.price)}
          </span>
        )}
      </div>
    </div>
  );
};

// Component Thống kê
const StatsSection = ({ stats }) => (
  <section className="student-homaepage-stats-section">
    <div className="student-homaepage-stats-grid">
      {stats.map((stat, index) => (
        <div key={index} className="student-homaepage-stat-item">
          <i className={`fas ${stat.icon} fa-3x`}></i>
          <p className="student-homaepage-stat-count">{stat.count}</p>
          <p className="student-homaepage-stat-label">{stat.label}</p>
        </div>
      ))}
    </div>
  </section>
);

// Component Đối tác
const PartnerSection = ({ partners }) => (
  <section className="student-homaepage-partner-section">
    <h2 className="student-homaepage-partner-title">
      <i className="fas fa-handshake"></i> Đối tác & Cộng đồng
    </h2>
    <div className="student-homaepage-partner-list">
      {partners.map((partner, index) => (
        <div key={index} className="student-homaepage-partner-item">
          <i className={`fab ${partner.logo} fa-3x`}></i>
          <span>{partner.name}</span>
        </div>
      ))}
    </div>
  </section>
);

// Component Phân trang
const PaginationControls = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;

  const pageNumbers = [];
  const maxPagesToShow = 5;
  let startPage, endPage;

  if (totalPages <= maxPagesToShow) {
    startPage = 1;
    endPage = totalPages;
  } else {
    const middle = Math.ceil(maxPagesToShow / 2);
    if (currentPage <= middle) {
      startPage = 1;
      endPage = maxPagesToShow;
    } else if (currentPage + middle > totalPages) {
      startPage = totalPages - maxPagesToShow + 1;
      endPage = totalPages;
    } else {
      startPage = currentPage - middle + 1;
      endPage = currentPage + middle - 1;
    }
  }
  startPage = Math.max(1, startPage);
  endPage = Math.min(totalPages, endPage);

  for (let i = startPage; i <= endPage; i++) {
    pageNumbers.push(i);
  }

  return (
    <div className="student-homaepage-pagination-controls">
      <button
        onClick={() => onPageChange(1)}
        disabled={currentPage === 1}
        className="student-homaepage-pagination-btn"
        aria-label="Trang đầu tiên"
      >
        <i className="fas fa-angle-double-left"></i>
      </button>
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="student-homaepage-pagination-btn"
        aria-label="Trang trước"
      >
        <i className="fas fa-angle-left"></i>
      </button>

      {startPage > 1 && (
        <span className="student-homaepage-pagination-ellipsis">...</span>
      )}

      {pageNumbers.map((number) => (
        <button
          key={number}
          onClick={() => onPageChange(number)}
          className={`student-homaepage-pagination-number-btn ${
            number === currentPage ? "active" : ""
          }`}
          aria-label={`Đi đến trang ${number}`}
        >
          {number}
        </button>
      ))}

      {endPage < totalPages && (
        <span className="student-homaepage-pagination-ellipsis">...</span>
      )}

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="student-homaepage-pagination-btn"
        aria-label="Trang tiếp theo"
      >
        <i className="fas fa-angle-right"></i>
      </button>
      <button
        onClick={() => onPageChange(totalPages)}
        disabled={currentPage === totalPages}
        className="student-homaepage-pagination-btn"
        aria-label="Trang cuối cùng"
      >
        <i className="fas fa-angle-double-right"></i>
      </button>
    </div>
  );
};

export default function HomePage() {
  // State chứa TẤT CẢ khóa học (chỉ dùng cho Search/Filter)
  const [allCourses, setAllCourses] = useState([]);

  // States chứa các danh sách khóa học cho Home Page sections
  const [topRatedCourses, setTopRatedCourses] = useState([]);
  const [newestCourses, setNewestCourses] = useState([]);
  const [promotionalCourses, setPromotionalCourses] = useState([]);
  const [topTeacherCourses, setTopTeacherCourses] = useState([]);
  const [freeCourses, setFreeCourses] = useState([]);

  // State để lưu thông tin Giảng viên nổi bật (rút trích từ topTeacherCourses)
  const [topTeachers, setTopTeachers] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [isFetchingUserId, setIsFetchingUserId] = useState(false);
  const [currentUserEnrollmentStatuses, setCurrentUserEnrollmentStatuses] =
    useState({});

  const [showCourseDetailModal, setShowCourseDetailModal] = useState(false);
  const [selectedCourseForDetail, setSelectedCourseForDetail] = useState(null);

  const [commentsToShow, setCommentsToShow] = useState(
    INITIAL_COMMENTS_TO_SHOW
  );
  const [totalCommentsInModal, setTotalCommentsInModal] = useState(0);
  const [expandedReplies, setExpandedReplies] = useState({});

  // NEW: State cho Phân trang
  const [currentPage, setCurrentPage] = useState(1);

  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const isLoggedIn = useMemo(() => !!token, [token]);

  // --- HELPER FUNCTIONS ---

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
      promoStartDate.setHours(0, 0, 0, 0);
      const promoEndDate = new Date(promotion.end_date);
      promoEndDate.setHours(23, 59, 59, 999);

      return now >= promoStartDate && now <= promoEndDate;
    }
    return false;
  }, []);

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
        return "Đã thanh toán";
      if (userEnrollmentStatus === ENROLLMENT_STATUS.CANCELLED)
        return "Thêm lại giỏ hàng";
      return "Thêm giỏ hàng";
    },
    []
  );

  const fetchCourseAverageRating = useCallback(async (courseId) => {
    try {
      const ratingData = await apiFetch(`/general/average/rating/${courseId}`);
      const avg = parseFloat(ratingData.averageRating);
      return isNaN(avg) ? "0.0" : avg.toFixed(1);
    } catch (error) {
      console.warn(
        `Không thể lấy số sao trung bình cho khóa học ${courseId}:`,
        error
      );
      return "0.0";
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
      return userData.id;
    } catch (err) {
      console.error("Lỗi khi lấy ID người dùng hiện tại:", err);
      setCurrentUserId(null);
      return null;
    } finally {
      setIsFetchingUserId(false);
    }
  }, [token]);

  const fetchCurrentUserEnrollments = useCallback(
    async (userId) => {
      if (!token || !userId) {
        setCurrentUserEnrollmentStatuses({});
        return {};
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
          return {};
        }

        const statusesMap = {};
        allEnrollmentsResponse.forEach((enroll) => {
          if (enroll.courseId && enroll.status) {
            statusesMap[enroll.courseId] = enroll.status.toUpperCase();
          }
        });
        setCurrentUserEnrollmentStatuses(statusesMap);
        return statusesMap;
      } catch (err) {
        console.error("Lỗi khi lấy đơn hàng của người dùng hiện tại:", err);
        setCurrentUserEnrollmentStatuses({});
        return {};
      }
    },
    [token]
  );

  // Helper để thêm chi tiết cho một danh sách khóa học
  const enrichCourseList = useCallback(
    async (courses, currentEnrollmentMap) => {
      if (!Array.isArray(courses)) return [];

      return Promise.all(
        courses.map(async (course) => {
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
          const averageRating = await fetchCourseAverageRating(course.id);

          let commentCount = 0;
          if (course.comments && course.comments.length > 0) {
            const replyIds = new Set();
            course.comments.forEach((c) => {
              if (c.replies && c.replies.length > 0) {
                c.replies.forEach((r) => replyIds.add(r.id));
              }
            });
            const topLevelComments = course.comments.filter(
              (c) => !replyIds.has(c.id)
            );

            // Tính commentCount: chỉ đếm các bình luận gốc có rating > 0
            commentCount = topLevelComments.filter((c) => c.rating > 0).length;
          }

          return {
            ...course,
            teacherName,
            userEnrollmentStatus,
            averageRating,
            commentCount,
          };
        })
      );
    },
    [fetchCourseAverageRating]
  );

  // Lấy dữ liệu trang chủ và làm giàu
  const fetchHomePageData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      let currentEnrollmentMap = {};
      if (isLoggedIn && currentUserId) {
        currentEnrollmentMap = await fetchCurrentUserEnrollments(currentUserId);
      } else {
        setCurrentUserEnrollmentStatuses({});
      }

      // 1. Fetch data for homepage sections
      const homePageData = await apiFetch("/general/homepage");

      // 2. Fetch ALL courses for filtering/searching (lấy 1 lần, cần thiết cho việc lọc toàn bộ)
      const allCoursesData = await apiFetch("/student/course");

      // 3. Enrich the data
      const enrichedAllCourses = await enrichCourseList(
        allCoursesData,
        currentEnrollmentMap
      );
      setAllCourses(enrichedAllCourses);

      const enrichedTopRated = await enrichCourseList(
        homePageData.topRatedCourses || [],
        currentEnrollmentMap
      );
      setTopRatedCourses(enrichedTopRated);

      const enrichedNewest = await enrichCourseList(
        homePageData.newestCourses || [],
        currentEnrollmentMap
      );
      setNewestCourses(enrichedNewest);

      const enrichedPromotional = await enrichCourseList(
        homePageData.promotionalCourses || [],
        currentEnrollmentMap
      );
      setPromotionalCourses(enrichedPromotional);

      const enrichedTopTeacher = await enrichCourseList(
        homePageData.topTeacherCourses || [],
        currentEnrollmentMap
      );
      setTopTeacherCourses(enrichedTopTeacher);

      const enrichedFree = await enrichCourseList(
        homePageData.freeCourses || [],
        currentEnrollmentMap
      );
      setFreeCourses(enrichedFree);

      // 4. Extract Top Teachers for the new section (simulated)
      const uniqueTeachers = {};
      enrichedTopTeacher.forEach((course) => {
        if (course.teacherName && course.teacherName !== "Đang cập nhật") {
          if (!uniqueTeachers[course.teacherName]) {
            // Simulated teacher data. In a real app, you would fetch dedicated teacher profiles.
            uniqueTeachers[course.teacherName] = {
              name: course.teacherName,
              // Heuristic: try to get a user avatar from the first comment's user, if available
              avatar: course.comments?.[0]?.user?.avatar || null,
              courseCount: 1,
              totalRating: parseFloat(course.averageRating || "0.0"),
              courseCountForRating: course.commentCount > 0 ? 1 : 0,
            };
          } else {
            uniqueTeachers[course.teacherName].courseCount += 1;
            uniqueTeachers[course.teacherName].totalRating += parseFloat(
              course.averageRating || "0.0"
            );
            uniqueTeachers[course.teacherName].courseCountForRating +=
              course.commentCount > 0 ? 1 : 0;
          }
        }
      });

      const finalTeachers = Object.values(uniqueTeachers)
        .map((teacher) => ({
          ...teacher,
          averageRating: (
            teacher.totalRating / (teacher.courseCountForRating || 1)
          ).toFixed(1),
        }))
        .slice(0, 5); // Take top 5
      setTopTeachers(finalTeachers);
    } catch (err) {
      console.error("Lỗi khi tải dữ liệu trang chủ:", err);
      setError(err.message || "Không thể tải dữ liệu trang chủ.");
      Swal.fire({
        title: "Lỗi!",
        text: err.message || "Không thể tải dữ liệu trang chủ.",
        icon: "error",
        confirmButtonColor: "#e63757",
      });
    } finally {
      setIsLoading(false);
    }
  }, [
    isLoggedIn,
    currentUserId,
    fetchCurrentUserEnrollments,
    enrichCourseList,
  ]);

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
        await fetchHomePageData();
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
      navigate,
      getUserEnrollmentStatusForCourse,
      fetchHomePageData,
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

        const averageRating = await fetchCourseAverageRating(courseId);

        let commentCount = 0;
        let totalCommentsIncludingReplies = 0;
        let uniqueComments = [];
        const initialExpandedRepliesState = {};

        if (courseDetails.comments && courseDetails.comments.length > 0) {
          const replyIds = new Set();
          courseDetails.comments.forEach((comment) => {
            if (comment.replies && comment.repllies.length > 0) {
              comment.replies.forEach((reply) => {
                replyIds.add(reply.id);
              });
            }
          });

          uniqueComments = courseDetails.comments.filter(
            (comment) => !replyIds.has(comment.id)
          );

          uniqueComments.forEach((comment) => {
            totalCommentsIncludingReplies++;
            if (comment.replies) {
              totalCommentsIncludingReplies += comment.replies.length;
              initialExpandedRepliesState[comment.id] = INITIAL_REPLIES_TO_SHOW;
            } else {
              initialExpandedRepliesState[comment.id] = 0;
            }
          });
          setTotalCommentsInModal(totalCommentsIncludingReplies);

          const commentsWithRating = uniqueComments.filter(
            (comment) => comment.rating > 0
          );
          commentCount = commentsWithRating.length;
        } else {
          setTotalCommentsInModal(0);
        }

        setCommentsToShow(INITIAL_COMMENTS_TO_SHOW);
        setExpandedReplies(initialExpandedRepliesState);

        setSelectedCourseForDetail({
          ...courseDetails,
          comments: uniqueComments,
          teacherName,
          userEnrollmentStatus,
          averageRating,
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
    [currentUserEnrollmentStatuses, fetchCourseAverageRating]
  );

  const closeCourseDetailModal = useCallback(() => {
    setShowCourseDetailModal(false);
    setSelectedCourseForDetail(null);
    setCommentsToShow(INITIAL_COMMENTS_TO_SHOW);
    setTotalCommentsInModal(0);
    setExpandedReplies({});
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

  // --- FILTERS & GROUPING ---
  const filteredCourses = useMemo(() => {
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

    return tempCourses;
  }, [searchTerm, selectedCategory, allCourses]);

  // NEW: Logic Phân trang
  const paginatedCourses = useMemo(() => {
    const startIndex = (currentPage - 1) * COURSES_PER_PAGE;
    const endIndex = startIndex + COURSES_PER_PAGE;
    return filteredCourses.slice(startIndex, endIndex);
  }, [filteredCourses, currentPage]);

  const totalPages = useMemo(() => {
    return Math.ceil(filteredCourses.length / COURSES_PER_PAGE);
  }, [filteredCourses]);

  const handlePageChange = useCallback((page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 300, behavior: "smooth" }); // Cuộn lên đầu trang danh sách khóa học
  }, []);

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
    if (!isFetchingUserId) {
      fetchHomePageData();
    }
  }, [isFetchingUserId, fetchHomePageData]);

  // NEW: Reset trang khi bộ lọc/tìm kiếm thay đổi
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategory]);

  // --- RENDER LOGIC ---

  const CourseCard = ({ course }) => {
    const activePromotion = isPromotionActive(course.promotion);
    const discountedPrice = activePromotion
      ? getDiscountedPrice(course.price, course.promotion.discount_value)
      : null;

    const userEnrollmentStatus = getUserEnrollmentStatusForCourse(course);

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
              <i className="fas fa-check-circle"></i> Đã thanh toán
            </div>
          )}

          <div className="student-homaepage-ratings-info">
            <span className="student-homaepage-rating-star">★</span>
            <span className="student-homaepage-rating-value">
              {course.averageRating || "0.0"}
            </span>
            <span className="student-homaepage-rating-count">
              ({course.commentCount} đánh giá)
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
          <h4 className="student-homaepage-course-title">{course.name}</h4>
          <p className="student-homaepage-course-teacher">
            Giáo viên: <strong>{course.teacherName || "Đang cập nhật"}</strong>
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
                  {new Date(course.promotion.end_date).toLocaleDateString(
                    "vi-VN"
                  )}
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
                cursor: canAddToCart || !isLoggedIn ? "pointer" : "not-allowed",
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
  };

  // Component Section đã được cập nhật logic "Xem thêm"
  const CourseSection = ({ title, courses, iconClass, linkCategory }) => {
    if (!courses || courses.length === 0) return null;

    // Giả định backend trả về nhiều, và chúng ta chỉ hiển thị 6
    const coursesToDisplay = courses.slice(0, FEATURED_COURSE_DISPLAY_LIMIT);
    const hasMore = courses.length > FEATURED_COURSE_DISPLAY_LIMIT;
    const remainingCount = courses.length - FEATURED_COURSE_DISPLAY_LIMIT;

    return (
      <div className="student-homaepage-category-section">
        <h2 className="student-homaepage-category-title">
          <i className={`fas ${iconClass}`}></i> {title}
        </h2>
        <div className="student-homaepage-course-grid">
          {coursesToDisplay.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
        {hasMore && (
          <button
            className="student-homaepage-btn-view-all-category"
            onClick={() => {
              // Khi click "Xem thêm", chuyển về chế độ lọc "Tất cả" hoặc
              // lọc theo category nếu có. Scroll to top.
              if (linkCategory) {
                setSelectedCategory(linkCategory);
              } else {
                setSelectedCategory("all");
                setSearchTerm("");
              }
              handlePageChange(1);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            Xem thêm khóa học ({remainingCount} còn lại)
            <i className="fas fa-arrow-right"></i>
          </button>
        )}
      </div>
    );
  };

  // Component Card Giảng viên
  const TopTeacherCard = ({ teacher }) => (
    <div className="student-homaepage-teacher-card">
      <div className="student-homaepage-teacher-avatar-wrapper">
        {teacher.avatar ? (
          <img
            src={`http://localhost:8080/uploads/${teacher.avatar}`}
            alt={teacher.name}
            className="student-homaepage-teacher-avatar"
          />
        ) : (
          <div className="student-homaepage-teacher-avatar-placeholder">
            <i className="fas fa-user-tie"></i>
          </div>
        )}
      </div>
      <h4 className="student-homaepage-teacher-name">{teacher.name}</h4>
      <p className="student-homaepage-teacher-info">
        <i className="fas fa-book"></i> {teacher.courseCount} Khóa học
      </p>
      <p className="student-homaepage-teacher-info">
        <i className="fas fa-star"></i> Đánh giá TB: {teacher.averageRating}
      </p>
      <button
        className="student-homaepage-teacher-btn-view"
        onClick={() => {
          setSearchTerm(teacher.name);
          setSelectedCategory("all");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      >
        Xem Khóa học
      </button>
    </div>
  );

  // Component Giới thiệu/Lợi ích
  const AboutUsSection = () => (
    <section className="student-homaepage-about-section">
      <h2 className="student-homaepage-about-title">
        <i className="fas fa-newspaper"></i> Học tập không giới hạn cùng
        E-Learning Platform
      </h2>
      <div className="student-homaepage-about-content">
        <p>
          Nền tảng của chúng tôi được xây dựng với sứ mệnh cung cấp kiến thức
          chất lượng cao, dễ tiếp cận và chi phí hợp lý cho mọi người học. Chúng
          tôi tin rằng giáo dục là chìa khóa mở ra tương lai.
        </p>
        <div className="student-homaepage-benefits-grid">
          <div className="student-homaepage-benefit-item">
            <i className="fas fa-video fa-2x"></i>
            <h4>Học từ Chuyên gia</h4>
            <p>
              Tiếp cận các khóa học được giảng dạy bởi các giảng viên có kinh
              nghiệm thực tế và uy tín hàng đầu trong ngành.
            </p>
          </div>
          <div className="student-homaepage-benefit-item">
            <i className="fas fa-mobile-alt fa-2x"></i>
            <h4>Linh hoạt Mọi lúc, Mọi nơi</h4>
            <p>
              Học tập trên mọi thiết bị (PC, tablet, di động) với tốc độ của
              riêng bạn. Xem lại bài giảng bất cứ lúc nào.
            </p>
          </div>
          <div className="student-homaepage-benefit-item">
            <i className="fas fa-certificate fa-2x"></i>
            <h4>Chứng chỉ Giá trị</h4>
            <p>
              Hoàn thành khóa học và nhận chứng chỉ để tăng cường hồ sơ cá nhân
              và cơ hội nghề nghiệp.
            </p>
          </div>
          <div className="student-homaepage-benefit-item">
            <i className="fas fa-users fa-2x"></i>
            <h4>Cộng đồng Hỗ trợ</h4>
            <p>
              Tham gia cộng đồng học viên sôi nổi, chia sẻ kiến thức và nhận sự
              hỗ trợ 24/7 từ giảng viên và trợ giảng.
            </p>
          </div>
        </div>
      </div>
    </section>
  );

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
      {/* 1. HERO SECTION (SIMPLE & FOCUSED) */}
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

      {/* NEW: 1.5. STATS SECTION */}
      {selectedCategory === "all" && searchTerm === "" && (
        <StatsSection stats={MOCK_STATS} />
      )}

      {/* NEW: 2. FEATURED CAROUSEL SECTION (Tách ra khỏi Hero) */}
      {topRatedCourses.length > 0 &&
        selectedCategory === "all" &&
        searchTerm === "" && (
          <section className="student-homaepage-featured-carousel-section">
            <div className="student-homaepage-course-carousel-container">
              <div className="student-homaepage-carousel-title-bar">
                <i className="fas fa-crown"></i>
                <span>Top Khóa học được đánh giá cao nhất</span>
                <i className="fas fa-crown"></i>
              </div>
              <div className="student-homaepage-course-carousel">
                {/* Lặp lại mảng để tạo hiệu ứng cuộn vô hạn (infinity scroll simulation) */}
                {[...topRatedCourses, ...topRatedCourses].map(
                  (course, index) => (
                    <CourseCarouselItem
                      key={course.id + "-" + index}
                      course={course}
                      formatVND={formatVND}
                    />
                  )
                )}
              </div>
            </div>
          </section>
        )}
      {/* END NEW: FEATURED CAROUSEL SECTION */}

      {/* 3. CATEGORY TABS (Bộ lọc thay thế cho Sidebar) */}
      <nav className="student-homaepage-category-tabs-container">
        <div className="student-homaepage-category-tabs">
          {ALL_CATEGORIES.map((category) => (
            <button
              key={category.value}
              className={`student-homaepage-category-tab ${
                selectedCategory === category.value ? "active" : ""
              }`}
              onClick={() => setSelectedCategory(category.value)}
              aria-label={`Lọc theo danh mục ${category.label}`}
            >
              {category.label}
            </button>
          ))}
        </div>
      </nav>

      {/* 4. MAIN CONTENT: COURSE LISTING */}
      <main className="student-homaepage-main-content">
        {selectedCategory === "all" && searchTerm === "" ? (
          /* HIỂN THỊ THEO CÁC SECTION NỔI BẬT */
          <section className="student-homaepage-grouped-listing">
            {/* 4. Khóa học mới ra mắt (Newest Courses) */}
            <CourseSection
              title="Khóa học mới ra mắt"
              courses={newestCourses}
              iconClass="fa-bolt"
              // Không truyền linkCategory vì đây là danh sách tổng hợp
            />

            {/* 5. Khóa học đang giảm giá (Discounted Courses) */}
            <CourseSection
              title="Khóa học đang giảm giá"
              courses={promotionalCourses}
              iconClass="fa-tag"
            />

            {/* 6. Khóa học miễn phí (Free Courses) */}
            <CourseSection
              title="Khóa học Miễn phí"
              courses={freeCourses}
              iconClass="fa-hand-holding-usd"
            />

            {/* 7. Giảng viên nổi bật (Top Teachers) */}
            {topTeachers.length > 0 && (
              <div className="student-homaepage-category-section">
                <h2 className="student-homaepage-category-title">
                  <i className="fas fa-chalkboard-teacher"></i> Giảng viên nổi
                  bật
                </h2>
                <div className="student-homaepage-teacher-grid">
                  {topTeachers.map((teacher, index) => (
                    <TopTeacherCard key={index} teacher={teacher} />
                  ))}
                </div>
              </div>
            )}

            {/* 8. Partner Section */}
            <PartnerSection partners={MOCK_PARTNERS} />

            {/* 9. Giới thiệu về website / Lợi ích */}
            <AboutUsSection />

            {topRatedCourses.length === 0 &&
              newestCourses.length === 0 &&
              promotionalCourses.length === 0 &&
              topTeacherCourses.length === 0 &&
              freeCourses.length === 0 && (
                <div className="student-homaepage-no-results full-width">
                  <i className="fas fa-exclamation-circle fa-4x"></i>
                  <p>
                    Không có khóa học nào để hiển thị trong các danh mục nổi
                    bật.
                  </p>
                </div>
              )}
          </section>
        ) : (
          /* HIỂN THỊ KẾT QUẢ TÌM KIẾM/LỌC */
          <section className="student-homaepage-course-listing full-width">
            <h2 className="student-homaepage-listing-header">
              {selectedCategory !== "all"
                ? `Khóa học trong danh mục: ${
                    ALL_CATEGORIES.find((c) => c.value === selectedCategory)
                      ?.label
                  } (${filteredCourses.length} khóa học)`
                : `Kết quả tìm kiếm cho: "${searchTerm}" (${filteredCourses.length} khóa học)`}
            </h2>
            {filteredCourses.length === 0 ? (
              <div className="student-homaepage-no-results">
                <i className="fas fa-exclamation-circle fa-4x"></i>
                <p>Không tìm thấy khóa học nào phù hợp với tiêu chí của bạn.</p>
              </div>
            ) : (
              <>
                <div className="student-homaepage-course-grid">
                  {/* Sử dụng paginatedCourses */}
                  {paginatedCourses.map((course) => (
                    <CourseCard key={course.id} course={course} />
                  ))}
                </div>
                {/* PHÂN TRANG */}
                <PaginationControls
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                />
              </>
            )}
          </section>
        )}
      </main>

      {/* Course Detail Modal (Giữ nguyên) */}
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

                          let starClass = "far fa-star";
                          if (isFullStar) {
                            starClass = "fas fa-star filled";
                          } else if (isHalfStar) {
                            starClass = "fas fa-star-half-alt filled";
                          }
                          return <i key={i} className={starClass}></i>;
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
                          .slice(0, commentsToShow)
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

                                        let starClass = "far fa-star";
                                        if (isFullStar) {
                                          starClass = "fas fa-star filled";
                                        } else if (isHalfStar) {
                                          starClass =
                                            "fas fa-star-half-alt filled";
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
                          }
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
