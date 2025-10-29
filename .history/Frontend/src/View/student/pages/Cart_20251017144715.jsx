import React, { useState, useEffect } from "react";
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2";
import "./Cart.css"; // Assuming you have a Cart.css for styling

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
      const pending = allEnrollments.filter((e) => e.status === "PENDING");

      const enrollmentsWithDetails = await Promise.all(
        pending.map(async (enroll) => {
          try {
            // Note: Your original backend enrollment object likely includes a 'course' object directly
            // or at least a 'courseId'. Assuming 'enroll.course.id' exists for course details API.
            // If enroll just has courseId: enroll.courseId
            const courseDetails = await apiFetch(
              `/student/course/${enroll.course.id}`
            );
            return { ...enroll, course: courseDetails };
          } catch (courseError) {
            console.error(
              `Không thể lấy thông tin khóa học ID ${enroll.course.id}`,
              courseError
            );
            return {
              ...enroll,
              course: { name: "Khóa học không tồn tại", price: 0 },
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

        if (response.ok) {
          // Check if response is successful
          Swal.fire("Đã hủy!", "Đơn đăng ký của bạn đã được hủy.", "success");

          fetchPendingEnrollments();
          window.dispatchEvent(new Event("cartUpdated"));
        } else {
          const errorData = await response
            .json()
            .catch(() => ({ message: response.statusText }));
          throw new Error(errorData.message || "Không thể hủy đơn đăng ký.");
        }
      } catch (error) {
        Swal.fire(
          "Lỗi!",
          error.message || "Không thể hủy đơn đăng ký.",
          "error"
        );
      }
    }
  };

  const handleCheckoutAll = async () => {
    Swal.fire({
      title: `Thanh toán tổng cộng ${subtotal.toLocaleString()} VND`,
      text: "Chức năng thanh toán đang được phát triển.",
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

  return (
    <div className="cart-page-container">
      <h1 className="page-title">🛒 Đơn Hàng Chờ Thanh Toán</h1>

      {pendingEnrollments.length === 0 ? (
        <div className="empty-cart-message">
          <i className="fas fa-shopping-cart fa-5x"></i>
          <p>
            Giỏ hàng của bạn đang trống. Hãy quay lại trang chủ để tìm khóa học!
          </p>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items-list">
            <h2>{pendingEnrollments.length} khóa học trong giỏ hàng</h2>
            {pendingEnrollments.map((enroll) => (
              <div key={enroll.id} className="cart-item-card">
                {enroll.course?.image ? (
                  <img
                    src={`http://localhost:8080/uploads/${enroll.course.image}`}
                    alt={enroll.course.name}
                    className="cart-item-image"
                  />
                ) : (
                  <div className="cart-item-no-image-placeholder">
                    <i className="fas fa-image"></i>
                    <span>Không có ảnh</span>
                  </div>
                )}
                <div className="cart-item-details">
                  <h3>{enroll.course?.name}</h3>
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
                    {new Date(enroll.date).toLocaleDateString("vi-VN")}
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
          </div>
        </div>
      )}
    </div>
  );
}
