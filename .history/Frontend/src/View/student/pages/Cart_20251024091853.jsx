import React, { useState, useEffect, useCallback } from "react";
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2";
import "./Cart.css";
import PaymentModal from "./PaymentModal";

// Helper function to format currency
const formatCurrency = (value) => {
  return parseFloat(value || 0).toLocaleString("vi-VN", {
    style: "currency",
    currency: "VND",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
};

export default function Cart() {
  const [pendingEnrollments, setPendingEnrollments] = useState([]);
  const [cancelledEnrollments, setCancelledEnrollments] = useState([]);
  const [completedEnrollments, setCompletedEnrollments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedEnrollment, setSelectedEnrollment] = useState(null);

  const token = localStorage.getItem("token");

  const BASE_BACKEND_URL = "http://localhost:8080";

  // Function to calculate discounted price
  const calculateDiscountedPrice = (price, promotion) => {
    if (promotion && promotion.discount_value) {
      const discount = (price * promotion.discount_value) / 100;
      return price - discount;
    }
    return price;
  };

  const fetchEnrollments = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    console.log("--- Starting fetchEnrollments ---");
    if (!token) {
      setIsLoading(false);
      console.log("No token found, skipping API calls.");
      return;
    }

    try {
      console.log("Attempting to fetch /student/enrollment...");
      const allEnrollmentsResponse = await apiFetch("/student/enrollment", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!Array.isArray(allEnrollmentsResponse)) {
        throw new Error(
          "Dữ liệu trả về từ /student/enrollment không phải mảng. Vui lòng kiểm tra API."
        );
      }

      console.log("Raw enrollments data:", allEnrollmentsResponse);

      const pending = [];
      const cancelled = [];
      const completed = [];

      const enrollmentsToProcess = allEnrollmentsResponse.filter(
        (e) =>
          e.status &&
          (e.status.trim().toUpperCase() === "PENDING" ||
            e.status.trim().toUpperCase() === "CANCELLED" ||
            e.status.trim().toUpperCase() === "COMPLETED")
      );

      if (enrollmentsToProcess.length === 0) {
        console.warn("⚠️ Không có đơn hàng nào.");
        setPendingEnrollments([]);
        setCancelledEnrollments([]);
        setCompletedEnrollments([]);
        return;
      }

      const enrollmentsWithDetails = await Promise.all(
        enrollmentsToProcess.map(async (enroll) => {
          const courseId = enroll.courseId;
          if (!courseId) {
            console.error(`Enrollment ID ${enroll.id} is missing a courseId.`);
            return {
              ...enroll,
              course: {
                id: null,
                name: "Khóa học không xác định (lỗi dữ liệu)",
                originalPrice: 0,
                price: 0,
                image: null,
                teacherName: "Không xác định",
                appliedPromotion: null,
              },
            };
          }

          try {
            const courseDetails = await apiFetch(
              `/student/course/${courseId}`,
              {
                headers: { Authorization: `Bearer ${token}` },
              }
            );

            let teacherName = "Đang cập nhật";
            const teacherResponse = await apiFetch(
              `/student/course/teacher/${courseId}`,
              { headers: { Authorization: `Bearer ${token}` } }
            );

            if (teacherResponse?.name) {
              teacherName = teacherResponse.name;
            } else {
              console.warn(
                `Không tìm thấy tên giáo viên cho courseId=${courseId}. Response:`,
                teacherResponse
              );
            }

            // --- PROMOTION LOGIC ---
            let originalPrice = courseDetails.price;
            let finalPrice = courseDetails.price;
            let appliedPromotion = null;

            if (courseDetails.promotion) {
              const currentDate = new Date();
              const startDate = new Date(courseDetails.promotion.start_date);
              const endDate = new Date(courseDetails.promotion.end_date);

              // Check if promotion is active
              if (currentDate >= startDate && currentDate <= endDate) {
                finalPrice = calculateDiscountedPrice(
                  originalPrice,
                  courseDetails.promotion
                );
                appliedPromotion = courseDetails.promotion;
                console.log(
                  `Promotion applied for course ${courseId}: ${courseDetails.promotion.name} (${courseDetails.promotion.discount_value}% off)`
                );
              } else {
                console.log(
                  `Promotion for course ${courseId} is not active or expired.`
                );
              }
            }

            return {
              ...enroll,
              course: {
                ...courseDetails,
                teacherName,
                originalPrice: originalPrice,
                price: finalPrice,
                appliedPromotion: appliedPromotion,
              },
            };
          } catch (error) {
            console.error(
              `Lỗi khi lấy chi tiết cho enrollment ID=${enroll.id}, Course ID=${courseId}:`,
              error
            );
            return {
              ...enroll,
              course: {
                id: courseId,
                name: "Khóa học không tồn tại hoặc lỗi tải",
                originalPrice: 0,
                price: 0,
                image: null,
                teacherName: "Không xác định",
                appliedPromotion: null,
              },
            };
          }
        })
      );

      // Separate into pending, cancelled, and completed after fetching details
      enrollmentsWithDetails.forEach((enroll) => {
        const status = enroll.status.trim().toUpperCase();
        if (status === "PENDING") {
          pending.push(enroll);
        } else if (status === "CANCELLED") {
          cancelled.push(enroll);
        } else if (status === "COMPLETED") {
          completed.push(enroll);
        }
      });

      setPendingEnrollments(pending);
      setCancelledEnrollments(cancelled);
      setCompletedEnrollments(completed);
      console.log("✅ Hoàn tất fetchEnrollments.");
    } catch (err) {
      console.error("Lỗi tổng quát khi tải đơn hàng:", err);
      setError(err.message || "Không thể tải đơn hàng của bạn.");
      Swal.fire(
        "Lỗi!",
        err.message || "Không thể tải đơn hàng của bạn.",
        "error"
      );
    } finally {
      setIsLoading(false);
      console.log("--- Finished fetchEnrollments ---");
    }
  }, [token]);

  useEffect(() => {
    if (!token) {
      Swal.fire({
        title: "Bạn chưa đăng nhập!",
        text: "Vui lòng đăng nhập để xem đơn hàng.",
        icon: "warning",
        confirmButtonColor: "#5624d0",
      });
      setIsLoading(false);
      return;
    }
    fetchEnrollments();
  }, [token, fetchEnrollments]);

  // Handle opening the payment modal for a specific enrollment
  const handleInitiatePayment = (enrollment) => {
    setSelectedEnrollment(enrollment);
    setShowPaymentModal(true);
  };

  // Handle actual payment processing after modal confirmation
  const handleProcessPayment = async (
    enrollmentId,
    amount,
    paymentMethod = "COD"
  ) => {
    try {
      const paymentPayload = { amount, method: paymentMethod };

      // Gọi API
      const data = await apiFetch(
        `/student/create/payment/course/${enrollmentId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(paymentPayload),
        }
      );

      // data chính là JSON object { message: "..." }
      Swal.fire(
        "Thành công!",
        data.message || "Thanh toán thành công.",
        "success"
      );
      setShowPaymentModal(false);
      fetchEnrollments();
      window.dispatchEvent(new Event("cartUpdated"));
    } catch (err) {
      console.error("Lỗi khi xử lý thanh toán:", err);
      Swal.fire(
        "Lỗi!",
        err.message || "Không thể xử lý thanh toán. Vui lòng thử lại.",
        "error"
      );
    }
  };

  const handleCancelEnrollment = async (enrollId, courseName) => {
    const result = await Swal.fire({
      title: "Bạn chắc chắn?",
      text: `Bạn muốn hủy đăng ký khóa học "${courseName}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Đồng ý hủy",
      cancelButtonText: "Không",
    });

    if (result.isConfirmed) {
      console.log(`Attempting to cancel enrollment ID: ${enrollId}`);
      try {
        await apiFetch(`/student/cancel/enrollment/${enrollId}`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });
        console.log(`Enrollment ID ${enrollId} successfully cancelled.`);

        Swal.fire("Đã hủy!", "Đơn đăng ký của bạn đã được hủy.", "success");

        fetchEnrollments();
        window.dispatchEvent(new Event("cartUpdated"));
      } catch (err) {
        console.error("Lỗi khi hủy đơn đăng ký:", err);
        Swal.fire(
          "Lỗi!",
          err.message || "Không thể hủy đơn đăng ký. Vui lòng thử lại.",
          "error"
        );
      }
    }
  };

  if (isLoading) {
    return (
      <div className="student-cart-loading-container">
        <i className="fas fa-spinner fa-spin fa-3x"></i>
        <p>Đang tải đơn hàng của bạn...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="student-cart-page-container">
        <h1 className="student-cart-page-title">🛒 Đơn Hàng Của Tôi</h1>
        <div className="student-cart-empty-cart-message student-cart-error-message-box">
          <i className="fas fa-exclamation-circle fa-5x"></i>
          <p className="student-cart-error-text">
            Đã xảy ra lỗi khi tải đơn hàng: {error}
          </p>
          <button
            onClick={fetchEnrollments}
            className="student-cart-retry-btn student-cart-modern-action-btn"
          >
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="student-cart-page-container">
        <h1 className="student-cart-page-title">🛒 Đơn Hàng Của Tôi</h1>
        <div className="student-cart-empty-cart-message">
          <i className="fas fa-shopping-cart fa-5x"></i>
          <p>Bạn chưa đăng nhập. Vui lòng đăng nhập để xem đơn hàng.</p>
        </div>
      </div>
    );
  }

  const hasAnyEnrollments =
    pendingEnrollments.length > 0 ||
    cancelledEnrollments.length > 0 ||
    completedEnrollments.length > 0;

  // Reusable Course Item Renderer
  const renderCourseItem = (
    enroll,
    isCancelled = false,
    isCompleted = false
  ) => {
    const course = enroll.course;
    const displayPrice = course?.price;
    const priceClass = isCancelled
      ? "student-cart-cancelled-price-display"
      : isCompleted
      ? "student-cart-paid-price"
      : "student-cart-discounted-price";
    const promotionTagClass = isCompleted
      ? "student-cart-promotion-tag-completed"
      : isCancelled
      ? "student-cart-promotion-tag-cancelled"
      : "student-cart-promotion-tag";
    const pricePrefix = isCompleted ? "Giá đã trả:" : "Giá:";

    // Construct the class name for the item card, adding 'student-cart-cancelled' or 'student-cart-completed' if applicable
    const itemCardClass = `student-cart-item-card ${
      isCancelled
        ? "student-cart-cancelled"
        : isCompleted
        ? "student-cart-completed"
        : ""
    }`;

    // Construct the status text class
    const statusTextClass = `student-cart-status-text ${
      isCancelled
        ? "student-cart-cancelled-text"
        : isCompleted
        ? "student-cart-completed-text"
        : ""
    }`;

    return (
      <div key={enroll.id} className={itemCardClass}>
        {course?.image ? (
          <img
            src={`${BASE_BACKEND_URL}/uploads/${course.image}`}
            alt={course.name || "Course Image"}
            className="student-cart-item-image"
          />
        ) : (
          <div className="student-cart-item-no-image-placeholder">
            <i className="fas fa-image"></i>
            <span>Không có ảnh</span>
          </div>
        )}
        <div className="student-cart-item-details">
          <h3>{course?.name || "Tên khóa học không xác định"}</h3>
          <p>
            Giáo viên: <strong>{course?.teacherName || "Đang cập nhật"}</strong>
          </p>
          {course?.appliedPromotion ? (
            <p className="student-cart-price-info">
              Giá gốc:{" "}
              <span className="student-cart-original-price">
                {formatCurrency(course.originalPrice)}
              </span>
              <br />
              {pricePrefix}{" "}
              <strong className={priceClass}>
                {formatCurrency(displayPrice)}
              </strong>
              <span className={promotionTagClass}>
                {" "}
                ({course.appliedPromotion.discount_value}% OFF)
              </span>
            </p>
          ) : (
            <p className="student-cart-price-info">
              {pricePrefix} <strong>{formatCurrency(displayPrice)}</strong>
            </p>
          )}

          {course?.appliedPromotion && (
            <p className="student-cart-promotion-details">
              <i className="fas fa-tags"></i> Khuyến mãi đã áp dụng:{" "}
              {course.appliedPromotion.name}
            </p>
          )}
          <p>
            Ngày đăng ký:{" "}
            {enroll.date
              ? new Date(enroll.date).toLocaleDateString("vi-VN")
              : "Không xác định"}
          </p>
          {/* Status indicators are now just text, not banners */}
          {isCancelled && (
            <p className={statusTextClass}>
              Trạng thái: <strong>Đã Hủy</strong>
            </p>
          )}
          {isCompleted && (
            <p className={statusTextClass}>
              Trạng thái: <strong>Đã Thanh Toán</strong>
            </p>
          )}
        </div>
        {!isCancelled && !isCompleted && (
          <div className="student-cart-action-buttons-group">
            <button
              onClick={() => handleInitiatePayment(enroll)}
              className="student-cart-pay-now-btn student-cart-modern-action-btn"
            >
              <i className="fas fa-money-bill-wave"></i> Thanh toán ngay
            </button>
            <button
              onClick={() => handleCancelEnrollment(enroll.id, course?.name)}
              className="student-cart-remove-btn"
            >
              <i className="fas fa-trash-alt"></i> Hủy
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="student-cart-page-container">
      <h1 className="student-cart-page-title">🛒 Đơn Hàng Của Tôi</h1>

      {!hasAnyEnrollments ? (
        <div className="student-cart-empty-cart-message">
          <i className="fas fa-shopping-cart fa-5x"></i>
          <p>
            Bạn chưa có đơn hàng nào. Hãy quay lại trang chủ để tìm khóa học!
          </p>
          <p>
            <a href="/" className="student-cart-browse-courses-link">
              Tìm kiếm khóa học ngay!
            </a>
          </p>
        </div>
      ) : (
        <div className="student-cart-layout">
          <div className="student-cart-enrollment-lists-wrapper">
            {pendingEnrollments.length > 0 && (
              <div className="student-cart-cart-items-list student-cart-section-card">
                <h2>
                  <i className="fas fa-hourglass-half"></i> Đơn hàng chờ thanh
                  toán ({pendingEnrollments.length} khóa học)
                </h2>
                {pendingEnrollments.map((enroll) =>
                  renderCourseItem(enroll, false, false)
                )}
              </div>
            )}

            {completedEnrollments.length > 0 && (
              <div className="student-cart-completed-items-list student-cart-section-card">
                <h2>
                  <i className="fas fa-check-circle"></i> Khóa học đã thanh toán
                  ({completedEnrollments.length} khóa học)
                </h2>
                {completedEnrollments.map((enroll) =>
                  renderCourseItem(enroll, false, true)
                )}
              </div>
            )}

            {cancelledEnrollments.length > 0 && (
              <div className="student-cart-cancelled-items-list student-cart-section-card">
                <h2>
                  <i className="fas fa-times-circle"></i> Đơn hàng đã hủy (
                  {cancelledEnrollments.length} khóa học)
                </h2>
                {cancelledEnrollments.map((enroll) =>
                  renderCourseItem(enroll, true, false)
                )}
              </div>
            )}
          </div>

          <div className="student-cart-summary-card">
            <h2>Tổng quan đơn hàng</h2>
            <div className="student-cart-summary-line">
              <span>Khóa học chờ thanh toán:</span>
              <strong>{pendingEnrollments.length}</strong>
            </div>
            <div className="student-cart-summary-line">
              <span>Khóa học đã thanh toán:</span>
              <strong>{completedEnrollments.length}</strong>
            </div>
            <div className="student-cart-summary-line">
              <span>Khóa học đã hủy:</span>
              <strong>{cancelledEnrollments.length}</strong>
            </div>
            <p
              className="student-cart-summary-note"
              style={{ marginTop: "30px" }}
            >
              Để thanh toán, vui lòng chọn nút "Thanh toán ngay" cho từng khóa
              học ở mục "Đơn hàng chờ thanh toán".
            </p>
          </div>
        </div>
      )}

      {showPaymentModal && selectedEnrollment && (
        <PaymentModal
          enrollment={selectedEnrollment}
          onClose={() => setShowPaymentModal(false)}
          onConfirmPayment={handleProcessPayment}
          formatCurrency={formatCurrency}
        />
      )}
    </div>
  );
}
