import React, { useState, useEffect, useCallback } from "react";
// Assuming apiFetch is correctly implemented in this path
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2";
import "./Cart.css"; // Ensure you have this CSS file and it's up-to-date with my previous suggestion

export default function Cart() {
  const [pendingEnrollments, setPendingEnrollments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null); // New state for error handling
  const token = localStorage.getItem("token");

  // --- Configuration ---
  const BASE_BACKEND_URL = "http://localhost:8080";

  // Memoized function for fetching enrollments to prevent unnecessary re-creations
  const fetchPendingEnrollments = useCallback(async () => {
    setIsLoading(true);
    setError(null); // Clear previous errors
    console.log("--- Starting fetchPendingEnrollments ---");
    console.log("Current token found:", !!token);
    // fetchPendingEnrollments; // This line is not needed, it's a recursive call. Remove it.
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

      // Đảm bảo dữ liệu là mảng
      if (!Array.isArray(allEnrollmentsResponse)) {
        throw new Error(
          "Dữ liệu trả về từ /student/enrollment không phải mảng. Vui lòng kiểm tra API."
        );
      }

      console.log("Raw enrollments data:", allEnrollmentsResponse);
      console.log(
        "Statuses:",
        allEnrollmentsResponse.map((e) => e.status)
      );

      // ✅ Lọc các đơn PENDING an toàn hơn - REMOVED e.course checks here
      // The `course` property will be fetched and added in the next `map` step.
      const pendingEnrollmentsFiltered = allEnrollmentsResponse.filter(
        (e) => e.status && e.status.trim().toUpperCase() === "PENDING"
      );

      console.log("Filtered pending enrollments:", pendingEnrollmentsFiltered);

      if (pendingEnrollmentsFiltered.length === 0) {
        console.warn("⚠️ Không có đơn PENDING nào.");
        setPendingEnrollments([]); // clear state
        return;
      }

      // ✅ Lấy thêm chi tiết khóa học & giáo viên
      const enrollmentsWithDetails = await Promise.all(
        pendingEnrollmentsFiltered.map(async (enroll) => {
          const courseId = enroll.courseId; // Use the new `courseId` property from the backend
          if (!courseId) {
            console.error(`Enrollment ID ${enroll.id} is missing a courseId.`);
            return {
              ...enroll,
              course: {
                id: null,
                name: "Khóa học không xác định (lỗi dữ liệu)",
                price: 0,
                image: null,
                teacherName: "Không xác định",
              },
            };
          }

          console.log(`Fetching details for course ID: ${courseId}`);

          try {
            // Course details
            const courseDetails = await apiFetch(
              `/student/course/${courseId}`,
              {
                headers: { Authorization: `Bearer ${token}` },
              }
            );
            console.log(`Course details for ${courseId}:`, courseDetails);

            // Teacher info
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

            return {
              ...enroll,
              course: {
                ...courseDetails,
                teacherName,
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
                id: courseId, // Still include the ID if available
                name: "Khóa học không tồn tại hoặc lỗi tải",
                price: 0,
                image: null,
                teacherName: "Không xác định",
              },
            };
          }
        })
      );

      // ✅ Cập nhật state cuối cùng
      setPendingEnrollments(enrollmentsWithDetails);
      console.log("✅ Hoàn tất fetchPendingEnrollments.");
    } catch (err) {
      console.error("Lỗi tổng quát khi tải giỏ hàng:", err);
      setError(err.message || "Không thể tải giỏ hàng của bạn.");
      Swal.fire(
        "Lỗi!",
        err.message || "Không thể tải giỏ hàng của bạn.",
        "error"
      );
    } finally {
      setIsLoading(false);
      console.log("--- Finished fetchPendingEnrollments ---");
    }
  }, [token]); // Dependency array

  useEffect(() => {
    if (!token) {
      // Show login warning immediately if no token is present
      Swal.fire({
        title: "Bạn chưa đăng nhập!",
        text: "Vui lòng đăng nhập để xem giỏ hàng.",
        icon: "warning",
        confirmButtonColor: "#5624d0",
      });
      setIsLoading(false); // Stop loading animation
      return;
    }
    fetchPendingEnrollments(); // Fetch data if token exists
  }, [token, fetchPendingEnrollments]); // Dependency array

  const subtotal = pendingEnrollments.reduce(
    (sum, enroll) => sum + parseFloat(enroll.course?.price || 0),
    0
  );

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

        fetchPendingEnrollments(); // Reload the list after cancellation
        window.dispatchEvent(new Event("cartUpdated")); // Trigger event for Header (if it listens)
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
    Swal.fire({
      title: `Thanh toán tổng cộng ${subtotal.toLocaleString("vi-VN", {
        style: "currency",
        currency: "VND",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      })}`,
      text: "Chức năng thanh toán đang được phát triển. Bạn sẽ được chuyển hướng đến trang thanh toán trong tương lai.",
      icon: "info",
      confirmButtonColor: "#5624d0",
    });
    // In a real application, you would make an API call here to initiate the payment process,
    // potentially sending all pending enrollments to the backend for final confirmation and payment gateway redirection.
    console.log("Checkout initiated (placeholder). Total:", subtotal);
  };

  // --- Render Logic ---

  if (isLoading) {
    return (
      <div className="loading-container">
        <i className="fas fa-spinner fa-spin fa-3x"></i>
        <p>Đang tải giỏ hàng...</p>
      </div>
    );
  }

  // Display error if fetching failed AFTER loading
  if (error) {
    return (
      <div className="cart-page-container">
        <h1 className="page-title">🛒 Đơn Hàng Chờ Thanh Toán</h1>
        <div className="empty-cart-message error-message-box">
          <i className="fas fa-exclamation-circle fa-5x"></i>
          <p className="error-text">Đã xảy ra lỗi khi tải giỏ hàng: {error}</p>
          <button
            onClick={fetchPendingEnrollments}
            className="retry-btn modern-action-btn"
          >
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  // Display message if no token is found (only when not loading and no other errors)
  if (!token) {
    return (
      <div className="cart-page-container">
        <h1 className="page-title">🛒 Đơn Hàng Chờ Thanh Toán</h1>
        <div className="empty-cart-message">
          <i className="fas fa-shopping-cart fa-5x"></i>
          <p>Bạn chưa đăng nhập. Vui lòng đăng nhập để xem giỏ hàng.</p>
          {/* Optionally add a login button here */}
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page-container">
      <h1 className="page-title">🛒 Đơn Hàng Chờ Thanh Toán</h1>

      {pendingEnrollments.length === 0 ? (
        <div className="empty-cart-message">
          <i className="fas fa-shopping-cart fa-5x"></i>
          <p>
            Giỏ hàng của bạn đang trống. Hãy quay lại trang chủ để tìm khóa học!
          </p>
          <p>
            <a href="/" className="browse-courses-link">
              Tìm kiếm khóa học ngay!
            </a>
          </p>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items-list">
            <h2>{pendingEnrollments.length} khóa học trong giỏ hàng</h2>
            {pendingEnrollments.map((enroll) => (
              <div key={enroll.id} className="cart-item-card">
                {" "}
                {/* Changed key to enroll.id */}
                {enroll.course?.image ? (
                  <img
                    // Dynamic image path using BASE_BACKEND_URL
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
                  <p>
                    Giá:{" "}
                    <strong>
                      {(enroll.course?.price || 0).toLocaleString("vi-VN", {
                        style: "currency",
                        currency: "VND",
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 0,
                      })}
                    </strong>
                  </p>
                  <p>
                    Ngày đăng ký:{" "}
                    {enroll.date
                      ? new Date(enroll.date).toLocaleDateString("vi-VN")
                      : "Không xác định"}
                  </p>
                </div>
                <button
                  onClick={
                    () => handleCancelEnrollment(enroll.id, enroll.course?.name) // Changed to enroll.id
                  }
                  className="remove-btn"
                >
                  <i className="fas fa-trash-alt"></i> Hủy
                </button>
              </div>
            ))}
          </div>

          <div className="cart-summary-card">
            <h2>Tóm tắt đơn hàng</h2>
            <div className="summary-line">
              <span>Tổng cộng ({pendingEnrollments.length} khóa học):</span>
              <strong>
                {subtotal.toLocaleString("vi-VN", {
                  style: "currency",
                  currency: "VND",
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 0,
                })}
              </strong>
            </div>
            <button
              onClick={handleCheckoutAll}
              className="modern-action-btn checkout-btn"
            >
              Tiến hành thanh toán
            </button>
            <p className="summary-note">
              Bạn có thể hủy các khóa học riêng lẻ nếu muốn.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
