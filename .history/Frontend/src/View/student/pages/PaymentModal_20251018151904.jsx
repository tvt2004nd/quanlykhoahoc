import React, { useState } from "react";
import "./PaymentModal.css"; // Create this CSS file for styling

const PaymentModal = ({
  enrollment,
  onClose,
  onConfirmPayment,
  formatCurrency,
}) => {
  // Thay đổi giá trị mặc định, ví dụ: "CreditCard" hoặc để null nếu muốn người dùng phải chọn
  const [selectedMethod, setSelectedMethod] = useState("CreditCard");
  const course = enrollment.course;

  if (!course) {
    return null; // Or render an error state
  }

  const handleConfirm = () => {
    // Truyền phương thức thanh toán đã chọn về hàm xử lý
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
                {/* Loại bỏ COD */}
                {/* <label className="radio-button">
                  <input
                    type="radio"
                    value="COD"
                    checked={selectedMethod === "COD"}
                    onChange={() => setSelectedMethod("COD")}
                  />
                  <span className="radio-custom"></span>
                  <i className="fas fa-cash-register"></i> Thanh toán khi nhận khóa học (COD)
                </label> */}

                {/* Credit Card - giờ đã được kích hoạt */}
                <label className="radio-button">
                  <input
                    type="radio"
                    value="CreditCard"
                    checked={selectedMethod === "CreditCard"}
                    onChange={() => setSelectedMethod("CreditCard")}
                  />
                  <span className="radio-custom"></span>
                  <i className="fas fa-credit-card"></i> Thẻ tín dụng/ghi nợ
                </label>

                {/* PayPal - giờ đã được kích hoạt */}
                <label className="radio-button">
                  <input
                    type="radio"
                    value="PayPal"
                    checked={selectedMethod === "PayPal"}
                    onChange={() => setSelectedMethod("PayPal")}
                  />
                  <span className="radio-custom"></span>
                  <i className="fab fa-paypal"></i> PayPal
                </label>

                {/* Thêm các phương thức khác nếu cần */}
                <label className="radio-button">
                  <input
                    type="radio"
                    value="BankTransfer"
                    checked={selectedMethod === "BankTransfer"}
                    onChange={() => setSelectedMethod("BankTransfer")}
                  />
                  <span className="radio-custom"></span>
                  <i className="fas fa-bank"></i> Chuyển khoản ngân hàng
                </label>
              </div>
            </div>
          </div>
        </div>

        <div className="modal-actions">
          <button className="cancel-payment-btn" onClick={onClose}>
            Hủy
          </button>
          {/* Nút xác nhận luôn enabled khi có phương thức được chọn */}
          <button
            className="confirm-payment-btn"
            onClick={handleConfirm}
            disabled={!selectedMethod}
          >
            Xác nhận thanh toán
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;
