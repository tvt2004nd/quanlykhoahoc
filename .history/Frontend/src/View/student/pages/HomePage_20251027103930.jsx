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
const FEATURED_COURSE_LIMIT = 6; // Giới hạn số lượng khóa học hiển thị cho mỗi nhóm đặc biệt
const TEACHER_LIMIT = 4; // Giới hạn số lượng giáo viên nổi bật

export default function HomePage() {
  const [allCourses, setAllCourses] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all"); // Dùng cho filter/tab
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [isFetchingUserId, setIsFetchingUserId] = useState(false);
  const [currentUserEnrollmentStatuses, setCurrentUserEnrollmentStatuses] =
    useState({});
  // Loại bỏ state allTeachers vì API bị lỗi.
  // const [allTeachers, setAllTeachers] = useState([]);

  // States mới cho Modal chi tiết khóa học
  const [showCourseDetailModal, setShowCourseDetailModal] = useState(false);
  const [selectedCourseForDetail, setSelectedCourseForDetail] = useState(null);

  // States để quản lý số lượng bình luận và tổng số bình luận trong modal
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
        return "Đã hoàn thành";
      if (userEnrollmentStatus === ENROLLMENT_STATUS.CANCELLED)
        return "Thêm lại giỏ hàng";
      return "Thêm giỏ hàng";
    },
    []
  );

  // Hàm dùng để fetch average rating từ endpoint mới
  const fetchCourseAverageRating = useCallback(async (courseId) => {
    try {
      // Endpoint này không có trong JSON mẫu nhưng cần thiết cho logic
      // Assume this API exists and works: /general/average/rating/{courseId}
      const ratingData = await apiFetch(`/general/average/rating/${courseId}`);
      const avg = parseFloat(ratingData.averageRating);
      return isNaN(avg) ? "0.0" : avg.toFixed(1);
    } catch (error) {
      //console.warn(`Không thể lấy số sao trung bình cho khóa học ${courseId}:`, error);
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
    } catch (err) {
      // console.error("Lỗi khi lấy ID người dùng hiện tại:", err);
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
          // console.error(
          //   "Dữ liệu trả về từ /student/enrollment không phải mảng."
          // );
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
        // console.error("Lỗi khi lấy đơn hàng của người dùng hiện tại:", err);
        setCurrentUserEnrollmentStatuses({});
      }
    },
    [token]
  );

  const fetchCourses = useCallback(async () => {
    // Đổi tên hàm để phản ánh chức năng mới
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

      // Fetch ALL courses from the single working endpoint
      const courseData = await apiFetch("/student/course");

      const coursesWithDetails = await Promise.all(
        courseData.map(async (course) => {
          let teacherName = "Đang cập nhật";
          let teacherId = null;
          let teacherAvatar = null; // Thêm teacherAvatar
          try {
            // Endpoint này có vẻ hoạt động nếu có teacherId trong course
            const teacherData = await apiFetch(
              `/student/course/teacher/${course.id}`
            );
            teacherName = teacherData.fullName;
            teacherId = teacherData.id;
            teacherAvatar = teacherData.avatar;
          } catch (teacherError) {
            // console.warn(
            //   `Không thể lấy thông tin giáo viên cho khóa học ID ${course.id}:`,
            //   teacherError
            // );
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

            commentCount = topLevelComments.filter((c) => c.rating > 0).length;
          }

          return {
            ...course,
            teacherName,
            teacherId,
            teacherAvatar, // Lưu teacherAvatar
            userEnrollmentStatus,
            averageRating,
            commentCount,
          };
        })
      );

      // Không fetch teachersData nữa

      setAllCourses(coursesWithDetails);
    } catch (err) {
      // console.error("Lỗi khi tải dữ liệu trang chủ:", err);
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
  }, [isLoggedIn, currentUserId, token, fetchCourseAverageRating]);

  // HandleAddToCart và handleViewCourseDetails (Giữ nguyên)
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
        fetchCourses(); // Tải lại dữ liệu sau khi thêm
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
        let teacherId = null;
        let teacherAvatar = null;
        try {
          const teacherData = await apiFetch(
            `/student/course/teacher/${courseId}`
          );
          teacherName = teacherData.fullName;
          teacherId = teacherData.id;
          teacherAvatar = teacherData.avatar;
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
          teacherId,
          teacherAvatar,
          userEnrollmentStatus,
          averageRating,
          commentCount,
        });
        setShowCourseDetailModal(true);
      } catch (err) {
        // console.error("Lỗi khi tải chi tiết khóa học:", err);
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

  // --- NEW: Featured Course Lists (Top Rated, Newest, Promotional, Free) and Top Teachers ---
  const sortedAndFilteredData = useMemo(() => {
    const activeCourses = allCourses.filter(
      (course) => course.status === "Activate"
    );

    // 1. Khóa học nổi bật (Top Rated)
    const topRatedCourses = [...activeCourses]
      .sort((a, b) => {
        const ratingA = parseFloat(a.averageRating || 0);
        const ratingB = parseFloat(b.averageRating || 0);
        return ratingB - ratingA; // Descending
      })
      .slice(0, FEATURED_COURSE_LIMIT);

    // 2. Khóa học mới ra mắt (Newest Courses - dựa trên ID)
    const newestCourses = [...activeCourses]
      .sort((a, b) => b.id - a.id) // Descending
      .slice(0, FEATURED_COURSE_LIMIT);

    // 3. Khóa học đang giảm giá (Discounted Courses)
    const promotionalCourses = activeCourses
      .filter((course) => isPromotionActive(course.promotion))
      .slice(0, FEATURED_COURSE_LIMIT);

    // 6. Khóa học miễn phí (Free Courses)
    const freeCourses = activeCourses
      .filter((course) => parseFloat(course.price) <= 0)
      .slice(0, FEATURED_COURSE_LIMIT);

    // 7. Giảng viên nổi bật (Top Teachers - Dựa trên tổng số lượt đăng ký)
    const teacherStats = activeCourses.reduce((acc, course) => {
      // Chỉ dựa vào thông tin thầy cô lấy được từ API /student/course/teacher/{courseId}
      if (course.teacherId && course.teacherName) {
        const enrollments = course.enrollments ? course.enrollments.length : 0;
        const teacherKey = course.teacherId; // Dùng ID để nhóm

        if (!acc[teacherKey]) {
          acc[teacherKey] = {
            id: course.teacherId,
            name: course.teacherName, // Lấy tên từ thông tin khóa học
            avatar: course.teacherAvatar, // Lấy avatar từ thông tin khóa học
            totalEnrollments: 0,
            courseCount: 0,
            courses: new Set(), // Dùng Set để đếm số khóa học duy nhất
          };
        }
        acc[teacherKey].totalEnrollments += enrollments;
        acc[teacherKey].courses.add(course.id); // Thêm ID khóa học vào Set
      }
      return acc;
    }, {});

    // Chuyển đổi từ Map sang Array và tính Course Count
    const allTeacherArray = Object.values(teacherStats).map((teacher) => ({
      ...teacher,
      courseCount: teacher.courses.size,
    }));

    // Lọc ra các giáo viên không có khóa học (vì họ không xuất hiện trong allCourses)
    // Và sắp xếp
    const topTeachers = allTeacherArray
      .sort((a, b) => b.totalEnrollments - a.totalEnrollments) // Sắp xếp theo tổng lượt đăng ký giảm dần
      .slice(0, TEACHER_LIMIT);

    return {
      topRatedCourses,
      newestCourses,
      promotionalCourses,
      freeCourses,
      topTeachers,
    };
  }, [allCourses, isPromotionActive]); // Loại bỏ allTeachers khỏi dependency

  const {
    topRatedCourses,
    newestCourses,
    promotionalCourses,
    freeCourses,
    topTeachers,
  } = sortedAndFilteredData;

  // 1. Lọc khóa học theo Category và Search Term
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

  // --- EFFECTS (Giữ nguyên) ---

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
      fetchCourses(); // Sử dụng hàm fetch mới
    }
  }, [isFetchingUserId, fetchCourses]);

  // --- RENDER COMPONENTS (Giữ nguyên) ---

  // CourseCard Component (Giữ nguyên)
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

    const isFree = parseFloat(course.price) <= 0;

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
            {isFree ? (
              <p className="student-homaepage-full-price is-free">
                <strong>MIỄN PHÍ</strong>
              </p>
            ) : activePromotion ? (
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

  // New: TeacherCard Component (Sử dụng teacher.avatar)
  const TeacherCard = ({ teacher }) => {
    return (
      <div className="student-homaepage-teacher-card">
        <div className="student-homaepage-teacher-avatar-wrapper">
          {teacher.avatar ? (
            <img
              src={`http://localhost:8080/uploads/${teacher.avatar}`}
              alt={teacher.name}
              className="student-homaepage-teacher-avatar"
            />
          ) : (
            <div className="student-homaepage-no-avatar-placeholder">
              <i className="fas fa-user-tie"></i>
            </div>
          )}
        </div>
        <div className="student-homaepage-teacher-info">
          <h4 className="student-homaepage-teacher-name">{teacher.name}</h4>
          <p className="student-homaepage-teacher-stats">
            <i className="fas fa-chalkboard-teacher"></i> {teacher.courseCount}{" "}
            Khóa học
          </p>
          <p className="student-homaepage-teacher-stats">
            <i className="fas fa-users"></i> {teacher.totalEnrollments} Học viên
          </p>
        </div>
      </div>
    );
  };

  // New: About Us Section (Giữ nguyên)
  const AboutUsSection = () => (
    <div className="student-homaepage-about-us-section">
      <h2 className="student-homaepage-category-title about-us-title">
        <i className="fas fa-info-circle"></i> Về nền tảng học trực tuyến của
        chúng tôi
      </h2>
      <div className="student-homaepage-about-us-content">
        <p className="student-homaepage-about-us-paragraph">
          Nền tảng của chúng tôi ra đời với sứ mệnh xóa bỏ rào cản địa lý và
          thời gian, mang tri thức chất lượng cao đến mọi người. Chúng tôi tự
          hào là nơi kết nối giữa những chuyên gia hàng đầu và cộng đồng học
          viên khao khát kiến thức. Mỗi khóa học trên hệ thống đều được tuyển
          chọn kỹ lưỡng, đảm bảo nội dung chuyên sâu và tính ứng dụng thực tiễn
          cao.
        </p>
        <h3 className="student-homaepage-benefit-title">
          Lợi ích khi tham gia cùng chúng tôi:
        </h3>
        <ul className="student-homaepage-benefit-list">
          <li className="student-homaepage-benefit-item animated-benefit">
            <i className="fas fa-graduation-cap"></i> Học tập linh hoạt: Tự do
            học bất cứ lúc nào, bất cứ nơi đâu, phù hợp với lịch trình bận rộn
            của bạn.
          </li>
          <li className="student-homaepage-benefit-item animated-benefit">
            <i className="fas fa-user-friends"></i> Cộng đồng hỗ trợ: Kết nối
            với giảng viên và các học viên khác, cùng nhau thảo luận và giải
            quyết vấn đề.
          </li>
          <li className="student-homaepage-benefit-item animated-benefit">
            <i className="fas fa-certificate"></i> Chứng chỉ uy tín: Nhận chứng
            chỉ hoàn thành khóa học, nâng cao giá trị hồ sơ cá nhân và cơ hội
            nghề nghiệp.
          </li>
          <li className="student-homaepage-benefit-item animated-benefit">
            <i className="fas fa-hand-holding-usd"></i> Chi phí hợp lý: Tiếp cận
            các khóa học chuyên sâu với mức giá tối ưu, cùng nhiều chương trình
            khuyến mãi và khóa học miễn phí.
          </li>
        </ul>
        <p className="student-homaepage-about-us-paragraph conclusion">
          Hãy bắt đầu hành trình khai phá tiềm năng của bạn ngay hôm nay!
        </p>
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="student-homaepage-loading-container">
        <i className="fas fa-spinner fa-spin fa-3x"></i>
        <p>Đang tải dữ liệu trang chủ...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="student-homaepage-error-message">Error: {error}</div>
    );
  }

  const isHomepageDefaultView = selectedCategory === "all" && searchTerm === "";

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

      {/* 2. CATEGORY TABS */}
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
        {isHomepageDefaultView ? (
          /* HIỂN THỊ CÁC NHÓM KHÓA HỌC ĐẶC BIỆT & GIẢNG VIÊN */
          <div className="student-homaepage-featured-listing">
            {/* 🌟 3. Khóa học nổi bật (Top Rated) */}
            {topRatedCourses.length > 0 && (
              <div
                className="student-homaepage-category-section section-top-rated animated-section"
                style={{ "--section-counter": 1 }} // Thêm counter cho animation
              >
                <h2 className="student-homaepage-category-title">
                  <i className="fas fa-star"></i> Khóa học nổi bật nhất
                  <span className="student-homaepage-section-badge">🌟</span>
                </h2>
                <div className="student-homaepage-course-grid">
                  {topRatedCourses.map((course) => (
                    <CourseCard key={course.id} course={course} />
                  ))}
                </div>
              </div>
            )}

            {/* 🔥 4. Khóa học mới ra mắt (Newest Courses) */}
            {newestCourses.length > 0 && (
              <div
                className="student-homaepage-category-section section-newest animated-section"
                style={{ "--section-counter": 2 }}
              >
                <h2 className="student-homaepage-category-title">
                  <i className="fas fa-fire"></i> Khóa học mới ra mắt
                  <span className="student-homaepage-section-badge">🔥</span>
                </h2>
                <div className="student-homaepage-course-grid">
                  {newestCourses.map((course) => (
                    <CourseCard key={course.id} course={course} />
                  ))}
                </div>
              </div>
            )}

            {/* 💰 5. Khóa học đang giảm giá (Discounted Courses) */}
            {promotionalCourses.length > 0 && (
              <div
                className="student-homaepage-category-section section-promotional animated-section"
                style={{ "--section-counter": 3 }}
              >
                <h2 className="student-homaepage-category-title">
                  <i className="fas fa-tags"></i> Khóa học đang giảm giá
                  <span className="student-homaepage-section-badge">💰</span>
                </h2>
                <div className="student-homaepage-course-grid">
                  {promotionalCourses.map((course) => (
                    <CourseCard key={course.id} course={course} />
                  ))}
                </div>
              </div>
            )}

            {/* 6. Khóa học miễn phí (Free Courses) */}
            {freeCourses.length > 0 && (
              <div
                className="student-homaepage-category-section section-free animated-section"
                style={{ "--section-counter": 4 }}
              >
                <h2 className="student-homaepage-category-title">
                  <i className="fas fa-gift"></i> Khóa học Miễn Phí
                  <span className="student-homaepage-section-badge">🎁</span>
                </h2>
                <div className="student-homaepage-course-grid">
                  {freeCourses.map((course) => (
                    <CourseCard key={course.id} course={course} />
                  ))}
                </div>
              </div>
            )}

            {/* 7. Giảng viên nổi bật (Top Teachers) */}
            {topTeachers.length > 0 && (
              <div
                className="student-homaepage-category-section section-teachers animated-section"
                style={{ "--section-counter": 5 }}
              >
                <h2 className="student-homaepage-category-title">
                  <i className="fas fa-crown"></i> Giảng viên nổi bật
                  <span className="student-homaepage-section-badge">👑</span>
                </h2>
                <div className="student-homaepage-teacher-grid">
                  {topTeachers.map((teacher) => (
                    <TeacherCard key={teacher.id} teacher={teacher} />
                  ))}
                </div>
              </div>
            )}

            {/* 9. Giới thiệu về website / Lợi ích */}
            <div
              className="student-homaepage-category-section section-about-us animated-section"
              style={{ "--section-counter": 6 }}
            >
              <AboutUsSection />
            </div>

            {/* Xử lý trường hợp không có khóa học nào */}
            {topRatedCourses.length === 0 &&
              newestCourses.length === 0 &&
              promotionalCourses.length === 0 &&
              freeCourses.length === 0 &&
              topTeachers.length === 0 && (
                <div className="student-homaepage-no-results full-width">
                  <i className="fas fa-exclamation-circle fa-4x"></i>
                  <p>
                    Không có khóa học nào để hiển thị. Vui lòng thử tìm kiếm
                    hoặc kiểm tra lại sau.
                  </p>
                </div>
              )}
          </div>
        ) : (
          /* HIỂN THỊ KẾT QUẢ TÌM KIẾM/LỌC */
          <section className="student-homaepage-course-listing full-width">
            <h2 className="student-homaepage-listing-header">
              {selectedCategory !== "all"
                ? `Khóa học trong danh mục: ${
                    ALL_CATEGORIES.find((c) => c.value === selectedCategory)
                      ?.label
                  }`
                : `Kết quả tìm kiếm cho: "${searchTerm}"`}
            </h2>
            {filteredCourses.length === 0 ? (
              <div className="student-homaepage-no-results">
                <i className="fas fa-exclamation-circle fa-4x"></i>
                <p>Không tìm thấy khóa học nào phù hợp với tiêu chí của bạn.</p>
              </div>
            ) : (
              <div className="student-homaepage-course-grid">
                {filteredCourses.map((course) => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </div>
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
                  {parseFloat(selectedCourseForDetail.price) <= 0 ? (
                    <p className="student-homaepage-modal-full-price is-free">
                      Giá: <strong>MIỄN PHÍ</strong>
                    </p>
                  ) : isPromotionActive(selectedCourseForDetail.promotion) ? (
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
