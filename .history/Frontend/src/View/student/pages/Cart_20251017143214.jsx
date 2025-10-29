import React, { useState, useEffect } from "react";
import { apiFetch } from "../../../utils/api.js"; // Đảm bảo đường dẫn đúng
import Swal from "sweetalert2";

export default function Cart() {
  const [pendingEnrollments, setPendingEnrollments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Lấy danh sách các đơn đăng ký PENDING từ DB
  const fetchPendingEnrollments = async () => {
    setIsLoading(true);
    try {
      const allEnrollments = await apiFetch("/student/enrollment");
      const pending = allEnrollments.filter((e) => e.status === "PENDING");

      // Lấy thêm thông tin chi tiết cho từng khóa học
      const enrollmentsWithDetails = await Promise.all(
        pending.map(async (enroll) => {
          try {
            // Giả định có API này để lấy thông tin khóa học
            const courseDetails = await apiFetch(
              `/student/course/${enroll.courseId}`
            );
            return { ...enroll, course: courseDetails };
          } catch (courseError) {
            console.error(
              `Không thể lấy thông tin khóa học ID ${enroll.courseId}`,
              courseError
            );
            return {
              ...enroll,
              course: { name: "Khóa học không tồn tại", price: 0 },
            }; // Fallback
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
    fetchPendingEnrollments();
  }, []);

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
        await apiFetch(`/student/cancel/enrollment/${enrollId}`, {
          method: "POST",
        });
        Swal.fire("Đã hủy!", "Đơn đăng ký của bạn đã được hủy.", "success");

        // Cập nhật lại giao diện và Header
        fetchPendingEnrollments();
        window.dispatchEvent(new Event("cartUpdated"));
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
    // Logic này yêu cầu một API backend mới, ví dụ: POST /student/enrollments/checkout
    // API này sẽ xử lý thanh toán (qua Stripe, MoMo...) và cập nhật status của tất cả đơn PENDING thành COMPLETED.
    Swal.fire({
      title: `Thanh toán tổng cộng ${subtotal.toLocaleString()} VND`,
      text: "Chức năng thanh toán đang được phát triển.",
      icon: "info",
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
    <div>
      <h1 className="page-title">🛒 Đơn Hàng Chờ Thanh Toán</h1>

      {pendingEnrollments.length === 0 ? (
        <p>
          Giỏ hàng của bạn đang trống. Hãy quay lại trang chủ để tìm khóa học!
        </p>
      ) : (
        <div className="cart-layout">
          <div className="cart-items-list">
            <h2>{pendingEnrollments.length} khóa học trong giỏ hàng</h2>
            {pendingEnrollments.map((enroll) => (
              <div key={enroll.enrollId} className="cart-item-card">
                <h3>{enroll.course?.name}</h3>
                <p>
                  Ngày đăng ký:{" "}
                  {new Date(enroll.date).toLocaleDateString("vi-VN")}
                </p>
                <p>
                  Giá:{" "}
                  <strong>
                    {(enroll.course?.price || 0).toLocaleString()} VND
                  </strong>
                </p>
                <button
                  onClick={() =>
                    handleCancelEnrollment(enroll.enrollId, enroll.course?.name)
                  }
                  className="remove-btn"
                  style={{
                    color: "#dc3545",
                    border: "none",
                    background: "none",
                    cursor: "pointer",
                  }}
                >
                  Hủy
                </button>
              </div>
            ))}
          </div>

          <div className="cart-summary-card">
            <h2>Tóm tắt</h2>
            <div className="summary-line">
              <span>Tổng tiền:</span>
              <strong>{subtotal.toLocaleString()} VND</strong>
            </div>
            <button
              onClick={handleCheckoutAll}
              className="modern-action-btn"
              style={{
                marginTop: "20px",
                width: "100%",
                backgroundColor: "#28a745",
              }}
            >
              Thanh toán ({subtotal.toLocaleString()} VND)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
