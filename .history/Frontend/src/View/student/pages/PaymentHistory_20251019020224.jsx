import React from "react";
import { Link } from "react-router-dom";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./CourseCardDisplay.css"; // CSS riêng cho thẻ khóa học

const formatCurrency = (value) => {
  return parseFloat(value || 0).toLocaleString("vi-VN", {
    style: "currency",
    currency: "VND",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
};

const BASE_BACKEND_URL = "http://localhost:8080";

export default function CourseCardDisplay({
  enroll,
  isCancelled = false,
  isCompleted = false,
  showActions = false,
  onInitiatePayment,
  onCancelEnrollment,
}) {
  const course = enroll.course;
  const displayPrice = course?.price;

  if (!course) {
    return (
      <div className="student-course-card student-course-card-error">
        <div className="student-course-card-content">
          <h3 className="student-course-card-title">
            Lỗi: Không tìm thấy thông tin khóa học.
          </h3>
          <p className="student-course-card-description">
            Mã đơn hàng: {enroll.id}
          </p>
        </div>
      </div>
    );
  }

  const statusText = isCompleted
    ? "Đã Thanh Toán"
    : isCancelled
    ? "Đã Hủy"
    : "Chờ Thanh Toán";
  const statusIcon = isCompleted
    ? "fas fa-check-circle"
    : isCancelled
    ? "fas fa-times-circle"
    : "fas fa-hourglass-half";
  const statusColorClass = isCompleted
    ? "status-completed"
    : isCancelled
    ? "status-cancelled"
    : "status-pending";

  return (
    <div
      className={`student-course-card animated-card ${
        isCancelled ? "card-cancelled" : ""
      } ${isCompleted ? "card-completed" : ""}`}
    >
      <Link
        to={`/student/course/${course.id}`}
        className="student-course-card-link"
      >
        <div className="student-course-card-image-wrapper">
          {course.image ? (
            <img
              src={`${BASE_BACKEND_URL}/uploads/${course.image}`}
              alt={course.name}
              className="student-course-card-image"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src =
                  "https://via.placeholder.com/300x200?text=No+Image";
              }}
            />
          ) : (
            <div className="student-course-card-no-image">
              <i className="fas fa-image"></i>
              <span>Không có ảnh</span>
            </div>
          )}
        </div>
        <div className="student-course-card-content">
          <h3 className="student-course-card-title">{course.name}</h3>
          <p className="student-course-card-teacher">
            <i className="fas fa-chalkboard-teacher"></i> Giáo viên:{" "}
            <strong>{course.teacherName || "Đang cập nhật"}</strong>
          </p>
          <p className="student-course-card-description">
            {course.description && course.description.length > 120
              ? course.description.substring(0, 120) + "..."
              : course.description || "Không có mô tả."}
          </p>
          <div className="student-course-card-footer">
            <span className={`student-course-status ${statusColorClass}`}>
              <i className={statusIcon}></i> {statusText}
            </span>
          </div>
        </div>
      </Link>
      <div className="student-course-card-price-and-actions">
        {course.appliedPromotion ? (
          <div className="price-info-card">
            <span className="original-price-card">
              {formatCurrency(course.originalPrice)}
            </span>
            <strong className="discounted-price-card">
              {formatCurrency(displayPrice)}
            </strong>
            <span className="promotion-tag-card">
              ({course.appliedPromotion.discount_value}% OFF)
            </span>
          </div>
        ) : (
          <strong className="final-price-card">
            {formatCurrency(displayPrice)}
          </strong>
        )}

        {showActions && (
          <div className="action-buttons-card-group">
            <button
              onClick={() => onInitiatePayment(enroll)}
              className="pay-now-btn-card modern-action-btn"
              title="Thanh toán khóa học này"
            >
              <i className="fas fa-money-bill-wave"></i> Thanh toán
            </button>
            <button
              onClick={() => onCancelEnrollment(enroll.id, course.name)}
              className="remove-btn-card"
              title="Hủy đơn hàng"
            >
              <i className="fas fa-trash-alt"></i> Hủy
            </button>
          </div>
        )}
        {!showActions && isCompleted && (
          <Link
            to={`/student/course/${course.id}`}
            className="student-learn-now-btn-card"
          >
            <i className="fas fa-play-circle"></i> Học ngay
          </Link>
        )}
        {!showActions && isCancelled && (
          <span className="info-message-card">
            Đã hủy lúc: {new Date(enroll.date).toLocaleDateString("vi-VN")}
          </span>
        )}
      </div>
    </div>
  );
}
