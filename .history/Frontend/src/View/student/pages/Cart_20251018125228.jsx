import React, { useState, useEffect, useCallback } from "react";
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2";
import "./Cart.css"; // Đảm bảo đường dẫn này đúng
import PaymentModal from "./PaymentModal"; // Import modal mới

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
  const [isModalOpen, setIsModalOpen] = useState(false); // State cho modal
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

  // Subtotal now uses the `price` property which stores the final (discounted) price
  const subtotal = pendingEnrollments.reduce(
    (sum, enroll) => sum + parseFloat(enroll.course?.price || 0),
    0
  );

  // Calculate total discount applied to pending items
  const totalDiscountAmount = pendingEnrollments.reduce((sum, enroll) => {
    if (
      enroll.course?.appliedPromotion &&
      enroll.course?.originalPrice !== enroll.course?.price
    ) {
      return sum + (enroll.course.originalPrice - enroll.course.price);
    }
    return sum;
  }, 0);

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

        fetchEnrollments(); // Reload the list after cancellation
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

  const handleCheckoutAll = () => {
    if (pendingEnrollments.length === 0) {
      Swal.fire("Thông báo", "Không có khóa học nào để thanh toán.", "info");
      return;
    }
    setIsModalOpen(true); // Mở modal khi nhấn "Tiến hành thanh toán"
  };

  // Hàm xử lý khi chọn phương thức thanh toán trong modal
  const handlePaymentMethodSelected = async (method) => {
    setIsModalOpen(false); // Đóng modal
    if (method === "vnpay") {
      try {
        // Gửi yêu cầu đến backend để tạo URL VNPay
        // enrollmentId tạm thời là của khóa học đầu tiên,
        // bạn có thể cần chỉnh lại để xử lý nhiều enrollment hoặc tạo một transaction ID tổng
        const response = await apiFetch(
          `/student/create-vnpay-url?amount=${subtotal}&orderInfo=Thanh toan don hang&enrollmentId=${pendingEnrollments[0].id}`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (response.paymentUrl) {
          // Chuyển hướng người dùng đến URL VNPay
          window.location.href = response.paymentUrl;
        } else {
          Swal.fire(
            "Lỗi!",
            "Không nhận được URL thanh toán từ VNPay.",
            "error"
          );
        }
      } catch (err) {
        console.error("Lỗi khi tạo URL VNPay:", err);
        Swal.fire(
          "Lỗi!",
          err.message ||
            "Không thể tạo URL thanh toán VNPay. Vui lòng thử lại.",
          "error"
        );
      }
    } else {
      Swal.fire(
        "Thông báo",
        `Bạn đã chọn phương thức: ${method}. (Chức năng đang được phát triển)`,
        "info"
      );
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
    const displayPrice =
      isCancelled || isCompleted
        ? course?.originalPrice || course?.price
        : course?.price;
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
      <div key={enroll.id} className={`cart-item-card ${itemClass}`}>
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
          {course?.appliedPromotion && !isCancelled ? ( // Show promotion for PENDING and COMPLETED
            <p className="price-info">
              Giá gốc:{" "}
              <span className="original-price">
                {formatCurrency(course.originalPrice)}
              </span>
              <br />
              {pricePrefix}{" "}
              <strong className={priceClass}>
                {formatCurrency(course.price)}
              </strong>
              <span className={promotionTagClass}>
                {" "}
                ({course.appliedPromotion.discount_value}% OFF)
              </span>
            </p>
          ) : course?.appliedPromotion && isCancelled ? ( // For cancelled, show original price and mention promo
            <p className="price-info">
              Giá gốc:{" "}
              <strong className="cancelled-price-display">
                {formatCurrency(course.originalPrice)}
              </strong>{" "}
              (Đã hủy)
              <br />
              <span className={promotionTagClass}>
                {" "}
                ({course.appliedPromotion.discount_value}% KM)
              </span>
            </p>
          ) : (
            // No promotion
            <p className="price-info">
              {pricePrefix} <strong>{formatCurrency(displayPrice)}</strong>
              {isCancelled && " (Đã hủy)"}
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
          <button
            onClick={() => handleCancelEnrollment(enroll.id, course?.name)}
            className="remove-btn"
          >
            <i className="fas fa-trash-alt"></i> Hủy
          </button>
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
          {/* Left Column: All Enrollment Lists */}
          <div className="enrollment-lists-wrapper">
            {/* PENDING Enrollments Section */}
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

            {/* COMPLETED Enrollments Section */}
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

            {/* CANCELLED Enrollments Section */}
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

          {/* Right Column: Cart Summary - Always render the card for consistent height */}
          <div className="cart-summary-card">
            <h2>Tóm tắt đơn hàng</h2>
            {pendingEnrollments.length > 0 ? (
              <>
                <div className="summary-line">
                  <span>
                    Tổng tiền hàng ({pendingEnrollments.length} khóa học):
                  </span>
                  <strong>
                    {formatCurrency(subtotal + totalDiscountAmount)}
                  </strong>
                </div>
                {totalDiscountAmount > 0 && (
                  <div className="summary-line discount-line">
                    <span>Giảm giá từ khuyến mãi:</span>
                    <strong className="discount-value">
                      - {formatCurrency(totalDiscountAmount)}
                    </strong>
                  </div>
                )}
                <div className="summary-line total-line">
                  <span>Tổng cộng (phải trả):</span>
                  <strong>{formatCurrency(subtotal)}</strong>
                </div>
                <button
                  onClick={handleCheckoutAll}
                  className="modern-action-btn checkout-btn"
                  disabled={pendingEnrollments.length === 0}
                >
                  Tiến hành thanh toán
                </button>
                <p className="summary-note">
                  Bạn có thể hủy các khóa học riêng lẻ nếu muốn.
                </p>
              </>
            ) : (
              <div style={{ textAlign: "center", padding: "20px" }}>
                <p className="summary-no-pending-message">
                  Không có khóa học nào chờ thanh toán.
                </p>
                <p className="summary-no-pending-message">
                  Hãy thêm khóa học vào giỏ để thanh toán!
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Payment Modal */}
      <PaymentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSelectMethod={handlePaymentMethodSelected}
        amount={subtotal}
      />
    </div>
  );
}
