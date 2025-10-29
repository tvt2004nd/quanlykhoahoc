import React, { useEffect } from "react"; // Chỉ import useEffect, không cần useState
import "./PaymentModal.css";
import { QRCodeCanvas } from "qrcode.react";

const formatCurrency = (value) => {
  return parseFloat(value || 0).toLocaleString("vi-VN", {
    style: "currency",
    currency: "VND",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
};

export default function PaymentModal({
  isOpen,
  onClose,
  amount,
  vnpayUrl, // Prop chứa URL thanh toán VNPay từ backend
}) {
  // useEffect này chỉ để lắng nghe khi modal mở/đóng hoặc URL thay đổi
  // không cần logic xử lý state nội bộ phức tạp vì chỉ có 1 phương thức
  useEffect(() => {
    // Không cần logic ở đây nữa vì Cart.jsx đã quản lý vnpayUrl và isOpen
  }, [isOpen, vnpayUrl]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose}>
          &times;
        </button>
        <h2>Quét mã QR để thanh toán</h2> {/* Tiêu đề mới */}
        <p className="modal-total-amount">
          Tổng cộng: <strong>{formatCurrency(amount)}</strong>
        </p>
        <div className="payment-options single-vnpay-option">
          {" "}
          {/* Class mới cho một lựa chọn duy nhất */}
          <div className="payment-option-card selected">
            <img
              src="https://static.vnpayment.vn/vnpay-logo.svg"
              alt="VNPay Logo"
            />
            <span>Thanh toán VNPay</span>
          </div>
        </div>
        <div className="qr-code-section">
          <h3>Sử dụng ứng dụng ngân hàng hoặc VNPay để quét mã</h3>
          {vnpayUrl ? (
            <div className="qr-wrapper">
              <QRCodeCanvas
                value={vnpayUrl}
                size={300} // Tăng kích thước QR code
                level="H"
                includeMargin={true} // Đảm bảo có lề để QR rõ nét hơn
              />
              <p className="qr-note">
                Hoặc click vào "Thanh toán ngay" để chuyển hướng trình duyệt đến
                cổng thanh toán VNPay.
              </p>
            </div>
          ) : (
            <p className="qr-loading-message">
              <i className="fas fa-spinner fa-spin"></i> Đang tạo mã QR...
            </p>
          )}
        </div>
        <button
          className="modal-action-btn"
          onClick={() => {
            if (vnpayUrl) {
              window.location.href = vnpayUrl; // Chuyển hướng khi nhấn nút
            }
          }}
          disabled={!vnpayUrl} // Disable nút nếu chưa có URL
        >
          Thanh toán ngay (VNPay)
        </button>
      </div>
    </div>
  );
}
