import React, { useState } from "react";
import "./PaymentModal.css"; // Create this CSS file for styling

const PaymentModal = ({
  enrollment,
  onClose,
  onConfirmPayment,
  formatCurrency,
}) => {
  const [selectedMethod, setSelectedMethod] = useState("COD"); // Default payment method
  const course = enrollment.course;

  if (!course) {
    return null; // Or render an error state
  }

  const handleConfirm = () => {
    // In a real application, you'd integrate with a payment gateway here.
    // For this example, we'll just pass the enrollment ID, amount, and selected method
    onConfirmPayment(enrollment.id, course.price, selectedMethod);
  };

  return (
    <div className="modal-backdrop">
      <div className="payment-modal">
        <button className="modal-close-btn" onClick={onClose}>
          &times;
        </button>
        <h2>Thanh Toán Khóa Học</h2>
        <div className="modal-content-payment">
          <div className="modal-course-info">
            {course.image ? (
              <img
                src={`http://localhost:8080/uploads/${course.image}`}
                alt={course.name}
                className="modal-course-image"
              />
            ) : (
              <div className="modal-course-no-image">
                <i className="fas fa-image"></i>
                <span>Không có ảnh</span>
              </div>
            )}
            <div className="modal-course-details">
              <h3>{course.name}</h3>
              <p>
                Giáo viên: <strong>{course.teacherName}</strong>
              </p>
              {course.appliedPromotion ? (
                <p>
                  Giá gốc:{" "}
                  <span className="modal-original-price">
                    {formatCurrency(course.originalPrice)}
                  </span>
                  <br />
                  Giá cuối cùng:{" "}
                  <strong className="modal-final-price">
                    {formatCurrency(course.price)}
                  </strong>
                  <span className="modal-promotion-tag">
                    {" "}
                    ({course.appliedPromotion.discount_value}% OFF)
                  </span>
                </p>
              ) : (
                <p>
                  Giá:{" "}
                  <strong className="modal-final-price">
                    {formatCurrency(course.price)}
                  </strong>
                </p>
              )}
            </div>
          </div>

          <div className="modal-payment-section">
            <p className="modal-amount-due">
              Tổng tiền cần thanh toán:{" "}
              <strong>{formatCurrency(course.price)}</strong>
            </p>

            <div className="payment-method-selection">
              <h4>Chọn phương thức thanh toán:</h4>
              <div className="radio-group">
                <label className="radio-button">
                  <input
                    type="radio"
                    value="COD"
                    checked={selectedMethod === "COD"}
                    onChange={() => setSelectedMethod("COD")}
                  />
                  <span className="radio-custom"></span>
                  <i className="fas fa-cash-register"></i> Thanh toán khi nhận
                  khóa học (COD)
                </label>
                {/* Add other payment methods here as placeholders */}
                <label className="radio-button disabled">
                  <input
                    type="radio"
                    value="CreditCard"
                    checked={selectedMethod === "CreditCard"}
                    onChange={() => setSelectedMethod("CreditCard")}
                    disabled
                  />
                  <span className="radio-custom"></span>
                  <i className="fas fa-credit-card"></i> Thẻ tín dụng/ghi nợ
                  (Đang phát triển)
                </label>
                <label className="radio-button disabled">
                  <input
                    type="radio"
                    value="PayPal"
                    checked={selectedMethod === "PayPal"}
                    onChange={() => setSelectedMethod("PayPal")}
                    disabled
                  />
                  <span className="radio-custom"></span>
                  <i className="fab fa-paypal"></i> PayPal (Đang phát triển)
                </label>
              </div>
            </div>
          </div>
        </div>

        <div className="modal-actions">
          <button className="cancel-payment-btn" onClick={onClose}>
            Hủy
          </button>
          <button
            className="confirm-payment-btn"
            onClick={handleConfirm}
            disabled={selectedMethod !== "COD"}
          >
            Xác nhận thanh toán
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;
