import React, { useState, useEffect, useCallback } from "react";
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2";
import "./Cart.css";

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
  const token = localStorage.getItem("token");

  const BASE_BACKEND_URL = "http://localhost:8080";

  // --- New state for Payment Modal ---
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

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
    if (!token) {
      setIsLoading(false);
      return;
    }

    try {
      const allEnrollmentsResponse = await apiFetch("/student/enrollment", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!Array.isArray(allEnrollmentsResponse)) {
        throw new Error(
          "Dữ liệu trả về từ /student/enrollment không phải mảng. Vui lòng kiểm tra API."
        );
      }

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
    } catch (err) {
      setError(err.message || "Không thể tải đơn hàng của bạn.");
      Swal.fire(
        "Lỗi!",
        err.message || "Không thể tải đơn hàng của bạn.",
        "error"
      );
    } finally {
      setIsLoading(false);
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
      try {
        await apiFetch(`/student/cancel/enrollment/${enrollId}`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });

        Swal.fire("Đã hủy!", "Đơn đăng ký của bạn đã được hủy.", "success");

        fetchEnrollments(); // Reload the list after cancellation
        window.dispatchEvent(new Event("cartUpdated"));
      } catch (err) {
        Swal.fire(
          "Lỗi!",
          err.message || "Không thể hủy đơn đăng ký. Vui lòng thử lại.",
          "error"
        );
      }
    }
  };

  // --- New Payment Modal Functions ---
  const fetchPaymentMethods = useCallback(async () => {
    // Simulate fetching payment methods from a backend or directly define them
    // In a real application, you would call an API like:
    // const response = await apiFetch("/payment/methods", { headers: { Authorization: `Bearer ${token}` } });
    // setPaymentMethods(response.data);

    // Mock data for demonstration
    const mockPaymentMethods = [
      {
        id: "vnpay",
        name: "VNPAY",
        icon: "https://vnpay.vn/assets/img/logo-primary.svg",
        description: "Thanh toán qua cổng VNPAY",
      },
      {
        id: "momo",
        name: "MoMo",
        icon: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/MoMo_Logo.svg/1200px-MoMo_Logo.svg.png",
        description: "Thanh toán qua ví điện tử MoMo",
      },
      {
        id: "zalopay",
        name: "ZaloPay",
        icon: "https://res.cloudinary.com/dt280u0g0/image/upload/v1703080708/zalopay_f8d4e9.png",
        description: "Thanh toán qua ví điện tử ZaloPay",
      },
      {
        id: "bank_transfer",
        name: "Chuyển khoản ngân hàng",
        icon: "https://cdn-icons-png.flaticon.com/512/3238/3238641.png",
        description: "Chuyển khoản trực tiếp",
      },
    ];
    setPaymentMethods(mockPaymentMethods);
    setSelectedPaymentMethod(mockPaymentMethods[0]?.id || null); // Auto-select first method
  }, []);

  useEffect(() => {
    if (showPaymentModal) {
      fetchPaymentMethods();
    }
  }, [showPaymentModal, fetchPaymentMethods]);

  const handleOpenPaymentModal = () => {
    if (pendingEnrollments.length === 0) {
      Swal.fire("Thông báo", "Không có khóa học nào để thanh toán.", "info");
      return;
    }
    setShowPaymentModal(true);
  };

  const handleClosePaymentModal = () => {
    setShowPaymentModal(false);
    setSelectedPaymentMethod(null);
    setIsProcessingPayment(false); // Reset processing state
  };

  const handleProcessPayment = async () => {
    if (!selectedPaymentMethod) {
      Swal.fire("Lỗi!", "Vui lòng chọn một phương thức thanh toán.", "warning");
      return;
    }

    setIsProcessingPayment(true);
    try {
      // For each pending enrollment, we need to create a payment.
      // This is a simplified example. In a real scenario, you might have a single
      // "checkout" endpoint that processes all pending enrollments and creates a single payment record.
      // Or, you might iterate and call an API for each, which is less efficient.

      // Let's assume a simplified single API call for all pending items for now
      // This would involve sending the list of enrollments and the selected payment method.

      const pendingEnrollmentIds = pendingEnrollments.map((e) => e.enrollId);

      // Example API call (you'll need a backend endpoint for this)
      // This endpoint should create a payment for each enrollment and update its status to 'COMPLETED'
      // It should also handle redirection to VNPAY/MoMo if applicable.
      const response = await apiFetch("/student/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          enrollmentIds: pendingEnrollmentIds,
          paymentMethod: selectedPaymentMethod,
          totalAmount: subtotal,
        }),
      });

      // Based on the response, you might redirect to a payment gateway
      if (response && response.paymentUrl) {
        window.location.href = response.paymentUrl; // Redirect to VNPAY/MoMo gateway
      } else {
        // If no redirect URL, assume immediate completion or a success message
        Swal.fire(
          "Thành công!",
          "Đơn hàng của bạn đã được thanh toán thành công.",
          "success"
        );
        fetchEnrollments(); // Reload enrollments to show them as completed
        window.dispatchEvent(new Event("cartUpdated"));
        handleClosePaymentModal();
      }
    } catch (err) {
      console.error("Lỗi khi xử lý thanh toán:", err);
      Swal.fire(
        "Lỗi!",
        err.message || "Không thể xử lý thanh toán. Vui lòng thử lại.",
        "error"
      );
    } finally {
      setIsProcessingPayment(false);
    }
  };

  // The handleCheckoutAll now just opens the modal
  const handleCheckoutAll = () => {
    handleOpenPaymentModal();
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
          {course?.appliedPromotion && !isCancelled ? (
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
          ) : course?.appliedPromotion && isCancelled ? (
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
      {showPaymentModal && (
        <div className="payment-modal-overlay">
          <div className="payment-modal-content">
            <button
              className="payment-modal-close-btn"
              onClick={handleClosePaymentModal}
            >
              &times;
            </button>
            <h2 className="payment-modal-title">Chọn Phương Thức Thanh Toán</h2>

            <div className="payment-amount-display">
              <p>Tổng số tiền cần thanh toán:</p>
              <strong className="total-amount-highlight">
                {formatCurrency(subtotal)}
              </strong>
            </div>

            <div className="payment-methods-list">
              {paymentMethods.length > 0 ? (
                paymentMethods.map((method) => (
                  <div
                    key={method.id}
                    className={`payment-method-item ${
                      selectedPaymentMethod === method.id ? "selected" : ""
                    }`}
                    onClick={() => setSelectedPaymentMethod(method.id)}
                  >
                    <img
                      src={method.icon}
                      alt={method.name}
                      className="payment-method-icon"
                    />
                    <div className="payment-method-info">
                      <h3>{method.name}</h3>
                      <p>{method.description}</p>
                    </div>
                    {selectedPaymentMethod === method.id && (
                      <i className="fas fa-check-circle selected-icon"></i>
                    )}
                  </div>
                ))
              ) : (
                <p>Đang tải phương thức thanh toán...</p>
              )}
            </div>

            <button
              className="modern-action-btn pay-now-btn"
              onClick={handleProcessPayment}
              disabled={!selectedPaymentMethod || isProcessingPayment}
            >
              {isProcessingPayment ? (
                <>
                  <i className="fas fa-spinner fa-spin"></i> Đang xử lý...
                </>
              ) : (
                `Thanh toán ${formatCurrency(subtotal)}`
              )}
            </button>
            <p className="payment-modal-note">
              Bạn sẽ được chuyển hướng đến cổng thanh toán để hoàn tất giao
              dịch.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
