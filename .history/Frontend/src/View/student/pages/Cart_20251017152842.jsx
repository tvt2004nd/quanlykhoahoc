import React, { useState, useEffect } from "react";
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2";
import "./Cart.css";

export default function Cart() {
  const [pendingEnrollments, setPendingEnrollments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const token = localStorage.getItem("token");

  const fetchPendingEnrollments = async () => {
    setIsLoading(true);
    try {
      const allEnrollments = await apiFetch("/student/enrollment", {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Filter for PENDING enrollments and ensure 'course' exists and has an 'id'
      const pending = allEnrollments.filter(
        (e) => e.status === "PENDING" && e.course && e.course.id
      );

      const enrollmentsWithDetails = await Promise.all(
        pending.map(async (enroll) => {
          // Add a protective check here as well, though the filter above should catch most
          if (!enroll.course || !enroll.course.id) {
            console.warn(
              `Enrollment ID ${enroll.enrollId} is missing course or course ID. Skipping detail fetch.`
            );
            return {
              ...enroll,
              course: {
                id: null,
                name: "Khóa học không tồn tại hoặc lỗi dữ liệu",
                price: 0,
                image: null,
                teacherName: "Không xác định",
              },
            };
          }

          const courseIdToFetch = enroll.course.id;

          try {
            const courseDetails = await apiFetch(
              `/student/course/${courseIdToFetch}`,
              { headers: { Authorization: `Bearer ${token}` } }
            );

            let teacherName = "Đang cập nhật";
            const teacherUserResponse = await apiFetch(
              `/student/course/teacher/${courseIdToFetch}`,
              { headers: { Authorization: `Bearer ${token}` } }
            );

            if (teacherUserResponse && teacherUserResponse.name) {
              teacherName = teacherUserResponse.name;
            }

            return {
              ...enroll,
              course: {
                ...courseDetails,
                teacherName: teacherName,
              },
            };
          } catch (itemError) {
            console.error(
              `Lỗi khi lấy chi tiết cho đơn đăng ký ID ${enroll.enrollId}, Course ID ${courseIdToFetch}:`,
              itemError
            );
            return {
              ...enroll,
              course: {
                id: courseIdToFetch,
                name: "Khóa học không tồn tại hoặc lỗi tải",
                price: 0,
                image: null,
                teacherName: "Không xác định",
              },
            };
          }
        })
      );
      setPendingEnrollments(enrollmentsWithDetails);
    } catch (error) {
      console.error("Lỗi khi tải giỏ hàng:", error);
      Swal.fire("Lỗi!", "Không thể tải giỏ hàng của bạn.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      Swal.fire({
        title: "Bạn chưa đăng nhập!",
        text: "Vui lòng đăng nhập để xem giỏ hàng.",
        icon: "warning",
        confirmButtonColor: "#5624d0",
      });
      setIsLoading(false);
      return;
    }
    fetchPendingEnrollments();
  }, [token]);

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
      try {
        const response = await apiFetch(
          `/student/cancel/enrollment/${enrollId}`,
          {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (!response.ok) {
          const errorText = await response.text();
          let errorMessage = `Lỗi HTTP: ${response.status}`;

          try {
            const errorData = JSON.parse(errorText);
            errorMessage = errorData.message || errorMessage;
          } catch {
            if (errorText)
              errorMessage += ` - ${errorText.substring(
                0,
                Math.min(errorText.length, 100)
              )}...`;
          }
          throw new Error(errorMessage);
        }

        Swal.fire("Đã hủy!", "Đơn đăng ký của bạn đã được hủy.", "success");

        fetchPendingEnrollments();
        window.dispatchEvent(new Event("cartUpdated"));
      } catch (error) {
        Swal.fire(
          "Lỗi!",
          error.message || "Không thể hủy đơn đăng ký. Vui lòng thử lại.",
          "error"
        );
      }
    }
  };

  const handleCheckoutAll = async () => {
    Swal.fire({
      title: `Thanh toán tổng cộng ${subtotal.toLocaleString()} VND`,
      text: "Chức năng thanh toán đang được phát triển. Bạn sẽ được chuyển hướng đến trang thanh toán trong tương lai.",
      icon: "info",
      confirmButtonColor: "#5624d0",
    });
  };

  if (isLoading) {
    return (
      <div className="loading-container">
        <i className="fas fa-spinner fa-spin fa-3x"></i>
        <p>Đang tải giỏ hàng...</p>
      </div>
    );
  }

  if (!token && !isLoading) {
    return (
      <div className="cart-page-container">
        <h1 className="page-title">🛒 Đơn Hàng Chờ Thanh Toán</h1>
        <div className="empty-cart-message">
          <i className="fas fa-shopping-cart fa-5x"></i>
          <p>Bạn chưa đăng nhập. Vui lòng đăng nhập để xem giỏ hàng.</p>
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
                    src={`http://localhost:8080/uploads/${enroll.course.image}`}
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
