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
  const BASE_BACKEND_URL = "http://localhost:8080"; // <--- IMPORTANT: Verify this matches your Spring Boot server URL
  // --- End Configuration ---

  // Memoized function for fetching enrollments to prevent unnecessary re-creations
  const fetchPendingEnrollments = useCallback(async () => {
    setIsLoading(true);
    setError(null); // Clear previous errors
    console.log("--- Starting fetchPendingEnrollments ---");
    console.log("Current token found:", !!token); // Use !! to get boolean status
    fetchPendingEnrollments;
    if (!token) {
      // If no token, set loading to false and return.
      // The useEffect below will handle the Swal message.
      setIsLoading(false);
      console.log("No token found, skipping API calls.");
      return;
    }

    try {
      // 1. Fetch all enrollments for the student
      console.log("Attempting to fetch /student/enrollment...");
      const allEnrollmentsResponse = await apiFetch("/student/enrollment", {
        headers: { Authorization: `Bearer ${token}` },
      });
      // Debug enrollment status
      console.log("Raw enrollments data:", allEnrollmentsResponse);
      console.log(
        "Statuses:",
        allEnrollmentsResponse.map((e) => e.status)
      );

      console.log("Raw enrollments data:", allEnrollmentsResponse);
      console.log(
        "Statuses:",
        allEnrollmentsResponse.map((e) => e.status)
      );

      const pending = allEnrollmentsResponse.filter(
        (e) => e.status?.toLowerCase() === "pending" && e.course && e.course.id
      );
      console.log("Filtered pending enrollments (debug only):", pending);

      console.log("Filtered pending enrollments:", pending);

      console.log("Response from /student/enrollment:", allEnrollmentsResponse);

      if (!Array.isArray(allEnrollmentsResponse)) {
        throw new Error(
          "Dữ liệu đơn đăng ký không phải là một mảng. Vui lòng kiểm tra API /student/enrollment."
        );
      }

      console.log("Filtered pending enrollments:", pending);

      if (pending.length === 0) {
        console.log("No pending enrollments found.");
        setPendingEnrollments([]); // Ensure state is cleared if no items
        return; // Exit early if nothing to process
      }

      // 3. Fetch detailed course and teacher info for each pending enrollment
      const enrollmentsWithDetails = await Promise.all(
        pending.map(async (enroll) => {
          const courseIdToFetch = enroll.course.id;
          console.log(`Fetching details for course ID: ${courseIdToFetch}`);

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

  // ✅ Lọc các đơn PENDING an toàn hơn
  const pendingEnrollments = allEnrollmentsResponse.filter(
    (e) =>
      e.status &&
      e.status.trim().toUpperCase() === "PENDING" &&
      e.course &&
      e.course.id
  );

  console.log("Filtered pending enrollments:", pendingEnrollments);

  if (pendingEnrollments.length === 0) {
    console.warn("⚠️ Không có đơn PENDING nào.");
    setPendingEnrollments([]); // clear state
    return;
  }

  // ✅ Lấy thêm chi tiết khóa học & giáo viên
  const enrollmentsWithDetails = await Promise.all(
    pendingEnrollments.map(async (enroll) => {
      const courseId = enroll.course.id;
      console.log(`Fetching details for course ID: ${courseId}`);

      try {
        // Course details
        const courseDetails = await apiFetch(`/student/course/${courseId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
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
          `Lỗi khi lấy chi tiết cho enrollment ID=${enroll.enrollId}, Course ID=${courseId}:`,
          error
        );
        return {
          ...enroll,
          course: {
            id: courseId,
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
  }, [token, apiFetch]); // Dependencies: re-create if token or apiFetch changes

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
              <div key={enroll.enrollId} className="cart-item-card">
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
                  onClick={() =>
                    handleCancelEnrollment(enroll.enrollId, enroll.course?.name)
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
