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
                originalPrice: 0, // Store original price
                price: 0, // Store final price (can be discounted)
                image: null,
                teacherName: "Không xác định",
                appliedPromotion: null, // Store applied promotion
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
                originalPrice: originalPrice, // Store original price
                price: finalPrice, // Store the final calculated price
                appliedPromotion: appliedPromotion, // Store applied promotion details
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

  const handleCheckoutAll = async () => {
    if (pendingEnrollments.length === 0) {
      Swal.fire("Thông báo", "Không có khóa học nào để thanh toán.", "info");
      return;
    }

    Swal.fire({
      title: `Tổng thanh toán: ${formatCurrency(subtotal)}`,
      html: `Chức năng thanh toán đang được phát triển.
             <br/> Bạn sẽ được chuyển hướng đến trang thanh toán trong tương lai.
             ${
               totalDiscountAmount > 0
                 ? `<br/><br/>Tiết kiệm được: <strong>${formatCurrency(
                     totalDiscountAmount
                   )}</strong> từ khuyến mãi.`
                 : ""
             }`,
      icon: "info",
      confirmButtonColor: "#5624d0",
    });
    console.log("Checkout initiated (placeholder). Total:", subtotal);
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
          {/* PENDING Enrollments Section */}
          {pendingEnrollments.length > 0 && (
            <div className="cart-items-list section-card">
              <h2>
                <i className="fas fa-hourglass-half"></i> Đơn hàng chờ thanh
                toán ({pendingEnrollments.length} khóa học)
              </h2>
              {pendingEnrollments.map((enroll) => (
                <div key={enroll.id} className="cart-item-card">
                  {enroll.course?.image ? (
                    <img
                      src={`${BASE_BACKEND_URL}/uploads/${enroll.course.image}`}
                      alt={enroll.course.name || "Course Image"}
                      className="cart-item-image"
                    />
                  ) : (
                    <div className="cart-item-no-image-placeholder">
                      <i className="fas fa-image"></i>
                      <span>Không có ảnh</span>
                    </div>
                  )}
                  <div className="cart-item-details">
                    <h3>
                      {enroll.course?.name || "Tên khóa học không xác định"}
                    </h3>
                    <p>
                      Giáo viên:{" "}
                      <strong>
                        {enroll.course?.teacherName || "Đang cập nhật"}
                      </strong>
                    </p>
                    {enroll.course?.appliedPromotion ? (
                      <p className="price-info">
                        Giá gốc:{" "}
                        <span className="original-price">
                          {formatCurrency(enroll.course.originalPrice)}
                        </span>
                        <br />
                        Giá sau KM:{" "}
                        <strong className="discounted-price">
                          {formatCurrency(enroll.course.price)}
                        </strong>
                        <span className="promotion-tag">
                          {" "}
                          ({enroll.course.appliedPromotion.discount_value}% OFF)
                        </span>
                      </p>
                    ) : (
                      <p className="price-info">
                        Giá:{" "}
                        <strong>{formatCurrency(enroll.course?.price)}</strong>
                      </p>
                    )}
                    {enroll.course?.appliedPromotion && (
                      <p className="promotion-details">
                        <i className="fas fa-tags"></i> Khuyến mãi:{" "}
                        {enroll.course.appliedPromotion.name}
                      </p>
                    )}
                    <p>
                      Ngày đăng ký:{" "}
                      {enroll.date
                        ? new Date(enroll.date).toLocaleDateString("vi-VN")
                        : "Không xác định"}
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      handleCancelEnrollment(enroll.id, enroll.course?.name)
                    }
                    className="remove-btn"
                  >
                    <i className="fas fa-trash-alt"></i> Hủy
                  </button>
                </div>
              ))}
              {pendingEnrollments.length > 0 && (
                <div className="cart-summary-card">
                  <h2>Tóm tắt đơn hàng</h2>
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
                </div>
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
              {cancelledEnrollments.map((enroll) => (
                <div key={enroll.id} className="cart-item-card cancelled">
                  {enroll.course?.image ? (
                    <img
                      src={`${BASE_BACKEND_URL}/uploads/${enroll.course.image}`}
                      alt={enroll.course.name || "Course Image"}
                      className="cart-item-image"
                    />
                  ) : (
                    <div className="cart-item-no-image-placeholder">
                      <i className="fas fa-image"></i>
                      <span>Không có ảnh</span>
                    </div>
                  )}
                  <div className="cart-item-details">
                    <h3>
                      {enroll.course?.name || "Tên khóa học không xác định"}
                    </h3>
                    <p>
                      Giáo viên:{" "}
                      <strong>
                        {enroll.course?.teacherName || "Đang cập nhật"}
                      </strong>
                    </p>
                    <p className="price-info">
                      Giá:{" "}
                      <strong className="cancelled-price">
                        {formatCurrency(
                          enroll.course?.originalPrice || enroll.course?.price
                        )}
                      </strong>{" "}
                      (Đã hủy)
                    </p>
                    {enroll.course?.appliedPromotion && (
                      <p className="promotion-details">
                        <i className="fas fa-tags"></i> Khuyến mãi đã áp dụng:{" "}
                        {enroll.course.appliedPromotion.name}
                      </p>
                    )}
                    <p>
                      Ngày đăng ký:{" "}
                      {enroll.date
                        ? new Date(enroll.date).toLocaleDateString("vi-VN")
                        : "Không xác định"}
                    </p>
                    <p className="cancelled-status">
                      Trạng thái: <strong>Đã Hủy</strong>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* COMPLETED Enrollments Section */}
          {completedEnrollments.length > 0 && (
            <div className="completed-items-list section-card">
              <h2>
                <i className="fas fa-check-circle"></i> Khóa học đã thanh toán (
                {completedEnrollments.length} khóa học)
              </h2>
              {completedEnrollments.map((enroll) => (
                <div key={enroll.id} className="cart-item-card completed">
                  {enroll.course?.image ? (
                    <img
                      src={`${BASE_BACKEND_URL}/uploads/${enroll.course.image}`}
                      alt={enroll.course.name || "Course Image"}
                      className="cart-item-image"
                    />
                  ) : (
                    <div className="cart-item-no-image-placeholder">
                      <i className="fas fa-image"></i>
                      <span>Không có ảnh</span>
                    </div>
                  )}
                  <div className="cart-item-details">
                    <h3>
                      {enroll.course?.name || "Tên khóa học không xác định"}
                    </h3>
                    <p>
                      Giáo viên:{" "}
                      <strong>
                        {enroll.course?.teacherName || "Đang cập nhật"}
                      </strong>
                    </p>
                    {enroll.course?.appliedPromotion ? (
                      <p className="price-info">
                        Giá gốc:{" "}
                        <span className="original-price-completed">
                          {formatCurrency(enroll.course.originalPrice)}
                        </span>
                        <br />
                        Giá đã trả:{" "}
                        <strong className="paid-price">
                          {formatCurrency(enroll.course.price)}
                        </strong>
                        <span className="promotion-tag-completed">
                          {" "}
                          ({enroll.course.appliedPromotion.discount_value}% OFF)
                        </span>
                      </p>
                    ) : (
                      <p className="price-info">
                        Giá đã trả:{" "}
                        <strong>{formatCurrency(enroll.course?.price)}</strong>
                      </p>
                    )}
                    {enroll.course?.appliedPromotion && (
                      <p className="promotion-details">
                        <i className="fas fa-tags"></i> Khuyến mãi đã áp dụng:{" "}
                        {enroll.course.appliedPromotion.name}
                      </p>
                    )}
                    <p>
                      Ngày thanh toán:{" "}
                      {enroll.date
                        ? new Date(enroll.date).toLocaleDateString("vi-VN")
                        : "Không xác định"}
                    </p>
                    <p className="completed-status">
                      Trạng thái: <strong>Đã Thanh Toán</strong>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
