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
          const courseId = enroll.course.courseId; // Access courseId from nested 'course' object
          if (!courseId) {
            console.error(
              `Enrollment ID ${enroll.enrollId} is missing a courseId.`
            );
            return {
              ...enroll,
              course: {
                courseId: null, // Changed from 'id' to 'courseId' to match backend domain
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
            // Ensure courseDetails.teacher is an object and has a userId to fetch teacher details
            if (courseDetails.teacher && courseDetails.teacher.userId) {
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
            } else {
              console.warn(
                `Course ${courseId} has no associated teacher information.`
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
              `Lỗi khi lấy chi tiết cho enrollment ID=${enroll.enrollId}, Course ID=${courseId}:`,
              error
            );
            return {
              ...enroll,
              course: {
                courseId: courseId, // Changed from 'id' to 'courseId'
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
    paymentMethod = "COD" // Default payment method
  ) => {
    try {
      const paymentPayload = {
        amount: amount,
        method: paymentMethod,
      };

      const response = await fetch(
        // Using fetch directly to catch response.ok
        `${BASE_BACKEND_URL}/student/create/payment/course/${enrollmentId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(paymentPayload),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData || "Thanh toán thất bại."); // Backend now returns a string for error message
      }

      Swal.fire("Thành công!", "Khóa học đã được thanh toán.", "success");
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
        const response = await fetch(
          // Using fetch directly to catch response.ok
          `${BASE_BACKEND_URL}/student/cancel/enrollment/${enrollId}`,
          {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData || "Hủy đơn đăng ký thất bại."); // Backend now returns a string for error message
        }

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
      <div className="loading-container">
        <i className="fas fa-spinner fa-spin fa-3x"></i>
        <p>Đang tải đơn hàng của bạn...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="cart-page-container">
        <h1 className="page-title">🛒 Đơn Hàng Của Tôi</h1>
        <div className="empty-cart-message error-message-box">
          <i className="fas fa-exclamation-circle fa-5x"></i>
          <p className="error-text">Đã xảy ra lỗi khi tải đơn hàng: {error}</p>
          <button
            onClick={fetchEnrollments}
            className="retry-btn modern-action-btn"
          >
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="cart-page-container">
        <h1 className="page-title">🛒 Đơn Hàng Của Tôi</h1>
        <div className="empty-cart-message">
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
    const itemClass = isCancelled
      ? "cancelled"
      : isCompleted
      ? "completed"
      : "";
    const displayPrice = course?.price;
    const priceClass = isCancelled
      ? "cancelled-price-display"
      : isCompleted
      ? "paid-price"
      : "discounted-price";
    const promotionTagClass = isCompleted
      ? "promotion-tag-completed"
      : isCancelled
      ? "promotion-tag-cancelled"
      : "promotion-tag";
    const pricePrefix = isCompleted ? "Giá đã trả:" : "Giá:";

    return (
      <div key={enroll.enrollId} className={`cart-item-card ${itemClass}`}>
        {" "}
        {/* Changed key to enroll.enrollId */}
        {course?.image ? (
          <img
            src={`${BASE_BACKEND_URL}/uploads/${course.image}`}
            alt={course.name || "Course Image"}
            className="cart-item-image"
          />
        ) : (
          <div className="cart-item-no-image-placeholder">
            <i className="fas fa-image"></i>
            <span>Không có ảnh</span>
          </div>
        )}
        <div className="cart-item-details">
          <h3>{course?.name || "Tên khóa học không xác định"}</h3>
          <p>
            Giáo viên: <strong>{course?.teacherName || "Đang cập nhật"}</strong>
          </p>
          {course?.appliedPromotion ? (
            <p className="price-info">
              Giá gốc:{" "}
              <span className="original-price">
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
            <p className="price-info">
              {pricePrefix} <strong>{formatCurrency(displayPrice)}</strong>
            </p>
          )}

          {course?.appliedPromotion && (
            <p className="promotion-details">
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
          {isCancelled && (
            <p className="cancelled-status">
              Trạng thái: <strong>Đã Hủy</strong>
            </p>
          )}
          {isCompleted && (
            <p className="completed-status">
              Trạng thái: <strong>Đã Thanh Toán</strong>
            </p>
          )}
        </div>
        {!isCancelled && !isCompleted && (
          <div className="action-buttons-group">
            <button
              onClick={() => handleInitiatePayment(enroll)}
              className="pay-now-btn modern-action-btn"
            >
              <i className="fas fa-money-bill-wave"></i> Thanh toán ngay
            </button>
            <button
              onClick={() =>
                handleCancelEnrollment(enroll.enrollId, course?.name)
              }
              className="remove-btn"
            >
              <i className="fas fa-trash-alt"></i> Hủy
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="cart-page-container">
      <h1 className="page-title">🛒 Đơn Hàng Của Tôi</h1>

      {!hasAnyEnrollments ? (
        <div className="empty-cart-message">
          <i className="fas fa-shopping-cart fa-5x"></i>
          <p>
            Bạn chưa có đơn hàng nào. Hãy quay lại trang chủ để tìm khóa học!
          </p>
          <p>
            <a href="/" className="browse-courses-link">
              Tìm kiếm khóa học ngay!
            </a>
          </p>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="enrollment-lists-wrapper">
            {pendingEnrollments.length > 0 && (
              <div className="cart-items-list section-card">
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
              <div className="completed-items-list section-card">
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
              <div className="cancelled-items-list section-card">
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

          <div className="cart-summary-card">
            <h2>Tổng quan đơn hàng</h2>
            <div className="summary-line">
              <span>Khóa học chờ thanh toán:</span>
              <strong>{pendingEnrollments.length}</strong>
            </div>
            <div className="summary-line">
              <span>Khóa học đã thanh toán:</span>
              <strong>{completedEnrollments.length}</strong>
            </div>
            <div className="summary-line">
              <span>Khóa học đã hủy:</span>
              <strong>{cancelledEnrollments.length}</strong>
            </div>
            <p className="summary-note" style={{ marginTop: "30px" }}>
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
