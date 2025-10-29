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
      // 1. Lấy tất cả các đơn đăng ký của sinh viên
      const allEnrollments = await apiFetch("/student/enrollment", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const pending = allEnrollments.filter((e) => e.status === "PENDING");

      // 2. Với mỗi đơn đăng ký PENDING, lấy chi tiết khóa học và thông tin giáo viên
      const enrollmentsWithDetails = await Promise.all(
        pending.map(async (enroll) => {
          // *** GIẢ ĐỊNH: ID của khóa học trong đối tượng enroll.course là 'id' ***
          // Nếu bạn dùng 'courseId' trong entity Courses, hãy đổi thành enroll.course.courseId
          const courseIdToFetch = enroll.course.id; // Lấy ID khóa học từ đối tượng course lồng trong enrollment

          try {
            // Lấy chi tiết Course bằng endpoint dành cho sinh viên
            // Thay đổi từ /teacher/course sang /student/course
            const courseDetails = await apiFetch(
              `/student/course/${courseIdToFetch}`,
              { headers: { Authorization: `Bearer ${token}` } }
            );

            let teacherName = "Đang cập nhật";
            // Lấy thông tin User của Teacher từ endpoint đã có (cũng dùng ID khóa học)
            const teacherUserResponse = await apiFetch(
              `/student/course/teacher/${courseIdToFetch}`,
              { headers: { Authorization: `Bearer ${token}` } }
            );

            if (teacherUserResponse && teacherUserResponse.name) {
              teacherName = teacherUserResponse.name;
            }

            // Trả về đối tượng enrollment đã được bổ sung thông tin
            return {
              ...enroll,
              course: {
                ...courseDetails, // Bao gồm các chi tiết khóa học từ /student/course/{id}
                teacherName: teacherName, // Thêm tên giáo viên vào đối tượng khóa học
              },
            };
          } catch (itemError) {
            console.error(
              `Lỗi khi lấy chi tiết cho đơn đăng ký ID ${enroll.enrollId}, Course ID ${courseIdToFetch}:`,
              itemError
            );
            // Trả về đối tượng enrollment với thông tin khóa học lỗi để vẫn hiển thị trên UI
            return {
              ...enroll,
              course: {
                id: courseIdToFetch, // Giữ lại ID để debug nếu cần
                name: "Khóa học không tồn tại hoặc lỗi tải",
                price: 0,
                image: null, // Đảm bảo có thuộc tính này để tránh lỗi hiển thị ảnh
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

          // Attempt to parse JSON. If it fails, the error will just fall through
          // and we'll use the default errorMessage or a snippet of errorText.
          try {
            const errorData = JSON.parse(errorText);
            errorMessage = errorData.message || errorMessage;
          } catch {
            // No 'e' here, as we don't need to use the parsing error object
            // If JSON parsing fails, errorText might contain plain text or HTML.
            // Add a snippet of the text to errorMessage if it's informative.
            if (errorText)
              errorMessage += ` - ${errorText.substring(
                0,
                Math.min(errorText.length, 100)
              )}...`;
          }
          throw new Error(errorMessage);
        }

        Swal.fire("Đã hủy!", "Đơn đăng ký của bạn đã được hủy.", "success");

        fetchPendingEnrollments(); // Tải lại danh sách sau khi hủy
        window.dispatchEvent(new Event("cartUpdated")); // Kích hoạt sự kiện để Header cập nhật
      } catch (error) {
        // This 'error' catches our custom thrown Error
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
    // Logic thực hiện thanh toán sẽ ở đây
    // Ví dụ: gọi API thanh toán, chuyển hướng đến trang thanh toán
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
