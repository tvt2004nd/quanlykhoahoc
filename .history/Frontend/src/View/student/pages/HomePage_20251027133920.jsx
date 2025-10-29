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
// Hằng số mới cho phân trang
const COURSES_PER_PAGE = 12;
// Số lượng khóa học mặc định hiển thị trong mỗi section
const COURSES_IN_SECTION = 6;

export default function HomePage() {
  // State chứa TẤT CẢ khóa học (chỉ dùng cho Search/Filter)
  const [allCourses, setAllCourses] = useState([]);

  // States chứa các danh sách khóa học cho Home Page sections
  const [topRatedCourses, setTopRatedCourses] = useState([]);
  const [newestCourses, setNewestCourses] = useState([]);
  const [promotionalCourses, setPromotionalCourses] = useState([]);
  const [topTeacherCourses, setTopTeacherCourses] = useState([]);
  const [freeCourses, setFreeCourses] = useState([]);

  // NEW: State để lưu thông tin Giảng viên nổi bật
  const [topTeachers, setTopTeachers] = useState([]);
  // NEW: State để theo dõi xem có nên hiển thị nút "Hiển thị thêm" không (cho các section)
  const [expandedSections, setExpandedSections] = useState({});

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [isFetchingUserId, setIsFetchingUserId] = useState(false);
  const [currentUserEnrollmentStatuses, setCurrentUserEnrollmentStatuses] =
    useState({});

  // NEW: States cho phân trang
  const [currentPage, setCurrentPage] = useState(1);

  const [showCourseDetailModal, setShowCourseDetailModal] = useState(false);
  const [selectedCourseForDetail, setSelectedCourseForDetail] = useState(null);

  const [commentsToShow, setCommentsToShow] = useState(
    INITIAL_COMMENTS_TO_SHOW
  );
  const [totalCommentsInModal, setTotalCommentsInModal] = useState(0);
  const [expandedReplies, setExpandedReplies] = useState({});

  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const isLoggedIn = useMemo(() => !!token, [token]);

  // --- HELPER FUNCTIONS (Giữ nguyên) ---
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
        return "Đã Thanh Toán";
      if (userEnrollmentStatus === ENROLLMENT_STATUS.CANCELLED)
        return "Thêm giỏ hàng";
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
      setCurrentPage(1); // Reset page khi tải lại dữ liệu

      // 1. Fetch data for homepage sections
      const homePageData = await apiFetch("/general/homepage");

      // 2. Fetch ALL courses for filtering/searching
      const allCoursesData = await apiFetch("/student/course");

      // 3. Enrich the data
      const enrichedAllCourses = await enrichCourseList(
        allCoursesData,
        currentEnrollmentMap
      );
      setAllCourses(enrichedAllCourses);

      // Giả định categories cho các khóa học top rated, newest... để có thể lọc "tất cả" sau này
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

      // 4. Extract Top Teachers
      const uniqueTeachers = {};
      enrichedTopTeacher.forEach((course) => {
        if (course.teacherName && !uniqueTeachers[course.teacherName]) {
          uniqueTeachers[course.teacherName] = {
            name: course.teacherName,
            avatar: course.comments?.[0]?.user?.avatar || null,
            courseCount: 1,
            averageRating: course.averageRating || "0.0",
          };
        } else if (course.teacherName && uniqueTeachers[course.teacherName]) {
          uniqueTeachers[course.teacherName].courseCount += 1;
        }
      });

      // Chỉ lấy 5 giảng viên nổi bật nhất
      setTopTeachers(Object.values(uniqueTeachers).slice(0, 5));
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

  // NEW: Hàm xử lý chuyển trang
  const handlePageChange = useCallback((pageNumber) => {
    setCurrentPage(pageNumber);
    // Cuộn lên đầu danh sách
    const headerElement = document.getElementById("course-listing-header");
    if (headerElement) {
      window.scrollTo(0, headerElement.offsetTop - 150);
    } else {
      window.scrollTo(0, 0);
    }
  }, []);

  // NEW: Hàm xử lý nút "Hiển thị thêm" cho các section
  const handleShowMoreSection = useCallback(
    (sectionName, totalCourses, category) => {
      // Chuyển sang chế độ xem tất cả (All Courses) và lọc theo Category đó
      if (category) {
        setSelectedCategory(category);
      } else {
        // Trường hợp đặc biệt: Khóa học nổi bật/mới nhất không có category, chuyển sang xem tất cả
        // và dùng search term rỗng.
        setSelectedCategory("all");
      }
      setSearchTerm("");
      setCurrentPage(1);
      window.scrollTo(0, 0);
    },
    []
  );

  // --- FILTERS, PAGINATION & GROUPING (Sử dụng allCourses để lọc) ---
  const { filteredCourses, currentCourses, totalFilteredPages } =
    useMemo(() => {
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

      // --- PHÂN TRANG ---
      const totalPages = Math.ceil(tempCourses.length / COURSES_PER_PAGE);

      // Đảm bảo currentPage không vượt quá totalPages
      const finalPage = Math.min(currentPage, Math.max(1, totalPages));

      const indexOfLastCourse = finalPage * COURSES_PER_PAGE;
      const indexOfFirstCourse = indexOfLastCourse - COURSES_PER_PAGE;
      const paginatedCourses = tempCourses.slice(
        indexOfFirstCourse,
        indexOfLastCourse
      );

      return {
        filteredCourses: tempCourses, // Danh sách đã lọc (toàn bộ)
        currentCourses: paginatedCourses, // Danh sách cho trang hiện tại
        totalFilteredPages: totalPages,
      };
    }, [searchTerm, selectedCategory, allCourses, currentPage]);

  // EFFECT: Reset trang khi bộ lọc/tìm kiếm thay đổi
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategory]);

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
              <i className="fas fa-check-circle"></i> Đã Thanh Toán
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

  // Component Section để giảm lặp code (Đã cập nhật)
  const CourseSection = ({ title, courses, iconClass, category }) => {
    // Tìm danh mục tương ứng
    const categoryOption = ALL_CATEGORIES.find((c) => c.label === category);
    const categoryValue = categoryOption ? categoryOption.value : null;

    // Lấy tất cả khóa học thuộc category này (nếu có category) HOẶC là danh sách courses ban đầu.
    const fullCourseList =
      categoryValue && categoryValue !== "all"
        ? allCourses.filter((c) => c.category === categoryValue)
        : courses;

    if (!fullCourseList || fullCourseList.length === 0) return null;

    const isExpanded = expandedSections[title];
    const coursesToDisplay = isExpanded
      ? fullCourseList
      : fullCourseList.slice(0, COURSES_IN_SECTION);

    // Nút Hiển thị thêm chỉ hiển thị nếu đây là danh mục cụ thể VÀ số lượng > giới hạn
    const showViewAllButton =
      !isExpanded && fullCourseList.length > COURSES_IN_SECTION;

    // Lấy tên category nếu có để hiển thị trên nút "Xem tất cả"
    const categoryName = categoryOption ? categoryOption.label : title;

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

        {/* NÚT HIỂN THỊ THÊM - CHỈ HIỂN THỊ TẠM THỜI TỪ DANH SÁCH BỎ LỌC ĐẦU TIÊN */}
        {showViewAllButton && (
          <button
            className="student-homaepage-btn-view-all-category"
            onClick={() =>
              setExpandedSections((prev) => ({ ...prev, [title]: true }))
            }
          >
            Hiển thị thêm {fullCourseList.length - coursesToDisplay.length} khóa
            học
            <i className="fas fa-arrow-down"></i>
          </button>
        )}

        {/* NÚT XEM TẤT CẢ - CHUYỂN SANG CHẾ ĐỘ TÌM KIẾM/LỌC CÓ PHÂN TRANG */}
        {fullCourseList.length > COURSES_IN_SECTION && (
          <button
            className="student-homaepage-btn-view-all-category primary-color-btn"
            onClick={() =>
              handleShowMoreSection(title, fullCourseList.length, categoryValue)
            }
          >
            Xem tất cả khóa học {categoryName} ({fullCourseList.length})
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
          window.scrollTo(0, 0);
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

  // NEW: Component Partner Section
  const PartnerSection = () => (
    <section className="student-homaepage-partner-section">
      <h2 className="student-homaepage-partner-title">
        Đối tác và Khách hàng tiêu biểu
      </h2>
      <div className="student-homaepage-partner-list">
        <div className="student-homaepage-partner-item">
          <i className="fas fa-university fa-3x"></i>
          Đại học XYZ
        </div>
        <div className="student-homaepage-partner-item">
          <i className="fas fa-building fa-3x"></i>
          Công ty ABC Software
        </div>
        <div className="student-homaepage-partner-item">
          <i className="fas fa-code-branch fa-3x"></i>
          Startup MNO Tech
        </div>
        <div className="student-homaepage-partner-item">
          <i className="fas fa-palette fa-3x"></i>
          Thiết kế Sáng tạo
        </div>
      </div>
    </section>
  );

  // NEW: Component Featured Course Carousel
  const FeaturedCourseCarousel = ({ courses }) => {
    if (!courses || courses.length < 5) return null; // Cần đủ khóa học để carousel hoạt động mượt

    // Lặp lại danh sách khóa học để tạo hiệu ứng cuộn vô hạn
    const doubledCourses = [...courses, ...courses];

    return (
      <section className="student-homaepage-featured-carousel-section">
        <div className="student-homaepage-course-carousel-container">
          <div className="student-homaepage-carousel-title-bar">
            <i className="fas fa-fire"></i> Khóa học "HOT" đang là Xu Hướng
          </div>
          <div className="student-homaepage-course-carousel">
            {doubledCourses.map((course, index) => {
              const activePromotion = isPromotionActive(course.promotion);
              const discountedPrice = activePromotion
                ? getDiscountedPrice(
                    course.price,
                    course.promotion.discount_value
                  )
                : null;

              return (
                <div
                  key={`${course.id}-${index}`}
                  className="student-homaepage-carousel-item"
                  onClick={() => handleViewCourseDetails(course.id)}
                >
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
                        <span>Không ảnh</span>
                      </div>
                    )}
                    <div className="student-homaepage-carousel-title-overlay">
                      {course.name}
                    </div>
                  </div>
                  <div className="student-homaepage-carousel-price-info">
                    {activePromotion ? (
                      <>
                        <p className="student-homaepage-carousel-original-price">
                          <del>{formatVND(course.price)}</del>
                        </p>
                        <p className="student-homaepage-carousel-discounted-price">
                          {formatVND(discountedPrice)}
                        </p>
                      </>
                    ) : (
                      <p className="student-homaepage-carousel-full-price">
                        {formatVND(course.price)}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  };

  // NEW: Component Stats Section
  const StatsSection = () => (
    <section className="student-homaepage-stats-section">
      <div className="student-homaepage-stats-grid">
        <div className="student-homaepage-stat-item">
          <i className="fas fa-users fa-3x"></i>
          <p className="student-homaepage-stat-count">99.9K+</p>
          <p className="student-homaepage-stat-label">Học viên tham gia</p>
        </div>
        <div className="student-homaepage-stat-item">
          <i className="fas fa-graduation-cap fa-3x"></i>
          <p className="student-homaepage-stat-count">850+</p>
          <p className="student-homaepage-stat-label">Khóa học đa dạng</p>
        </div>
        <div className="student-homaepage-stat-item">
          <i className="fas fa-star fa-3x"></i>
          <p className="student-homaepage-stat-count">4.8/5</p>
          <p className="student-homaepage-stat-label">Đánh giá trung bình</p>
        </div>
        <div className="student-homaepage-stat-item">
          <i className="fas fa-chalkboard-teacher fa-3x"></i>
          <p className="student-homaepage-stat-count">120+</p>
          <p className="student-homaepage-stat-label">Giảng viên chất lượng</p>
        </div>
      </div>
    </section>
  );

  // NEW: Component Pagination
  const PaginationControls = ({
    currentPage,
    totalPages,
    onPageChange,
    maxVisiblePages = 5,
  }) => {
    if (totalPages <= 1) return null;

    const pageNumbers = [];
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    // Điều chỉnh nếu bị lệch về cuối
    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pageNumbers.push(i);
    }

    const renderPageButton = (pageNumber) => (
      <button
        key={pageNumber}
        className={`student-homaepage-pagination-number-btn ${
          currentPage === pageNumber ? "active" : ""
        }`}
        onClick={() => onPageChange(pageNumber)}
      >
        {pageNumber}
      </button>
    );

    return (
      <div className="student-homaepage-pagination-controls">
        <button
          className="student-homaepage-pagination-btn"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
        >
          <i className="fas fa-chevron-left"></i>
        </button>

        {/* Hiển thị trang đầu tiên nếu cần */}
        {startPage > 1 && (
          <>
            {renderPageButton(1)}
            {startPage > 2 && (
              <span className="student-homaepage-pagination-ellipsis">...</span>
            )}
          </>
        )}

        {/* Hiển thị các trang chính */}
        {pageNumbers.map(renderPageButton)}

        {/* Hiển thị trang cuối cùng nếu cần */}
        {endPage < totalPages && (
          <>
            {endPage < totalPages - 1 && (
              <span className="student-homaepage-pagination-ellipsis">...</span>
            )}
            {renderPageButton(totalPages)}
          </>
        )}

        <button
          className="student-homaepage-pagination-btn"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          <i className="fas fa-chevron-right"></i>
        </button>
      </div>
    );
  };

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
      {/* 1. HERO SECTION */}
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

      {/* NEW: 1.5 FEATURED COURSE CAROUSEL */}
      <FeaturedCourseCarousel courses={topRatedCourses} />

      {/* 2. CATEGORY TABS (Bộ lọc thay thế cho Sidebar) */}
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

      {/* 3. MAIN CONTENT: COURSE LISTING */}
      <main className="student-homaepage-main-content">
        {selectedCategory === "all" && searchTerm === "" ? (
          /* HIỂN THỊ THEO CÁC SECTION NỔI BẬT */
          <section className="student-homaepage-grouped-listing">
            {/* NEW: Stats Section */}
            <StatsSection />

            {/* 3. Khóa học nổi bật (Top Rated) */}
            <CourseSection
              title="Khóa học nổi bật"
              courses={topRatedCourses}
              iconClass="fa-star"
              category={null} // Không có category cụ thể, xem tất cả sẽ hiện tất cả
            />

            {/* 4. Khóa học mới ra mắt (Newest Courses) */}
            <CourseSection
              title="Khóa học mới ra mắt"
              courses={newestCourses}
              iconClass="fa-bolt"
              category={null}
            />

            {/* 5. Khóa học đang giảm giá (Discounted Courses) */}
            <CourseSection
              title="Khóa học đang giảm giá"
              courses={promotionalCourses}
              iconClass="fa-tag"
              category={null}
            />

            {/* 6. Khóa học miễn phí (Free Courses) */}
            <CourseSection
              title="Khóa học Miễn phí"
              courses={freeCourses}
              iconClass="fa-hand-holding-usd"
              category={null}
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

            {/* 9. Giới thiệu về website / Lợi ích */}
            <AboutUsSection />

            {/* 10. Partner Section */}
            <PartnerSection />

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
          /* HIỂN THỊ KẾT QUẢ TÌM KIẾM/LỌC (sử dụng allCourses và filteredCourses) */
          <section className="student-homaepage-course-listing full-width">
            <h2
              className="student-homaepage-listing-header"
              id="course-listing-header"
            >
              {selectedCategory !== "all"
                ? `Tất cả Khóa học trong danh mục: ${
                    ALL_CATEGORIES.find((c) => c.value === selectedCategory)
                      ?.label
                  } (${filteredCourses.length})`
                : `Kết quả tìm kiếm cho: "${searchTerm}" (${filteredCourses.length})`}
            </h2>
            {currentCourses.length === 0 ? (
              <div className="student-homaepage-no-results">
                <i className="fas fa-exclamation-circle fa-4x"></i>
                <p>Không tìm thấy khóa học nào phù hợp với tiêu chí của bạn.</p>
              </div>
            ) : (
              <>
                <div className="student-homaepage-course-grid">
                  {currentCourses.map((course) => (
                    <CourseCard key={course.id} course={course} />
                  ))}
                </div>
                {/* NEW: Pagination Controls */}
                <PaginationControls
                  currentPage={currentPage}
                  totalPages={totalFilteredPages}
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
          {/* ... (Modal content remains the same) */}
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
                        <span className="status-completed">Đã Thanh Toán</span>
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
