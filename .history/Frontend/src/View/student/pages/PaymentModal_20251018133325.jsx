import React, { useEffect } from "react";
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
        <h2>Quét mã QR để thanh toán</h2>
        <p className="modal-total-amount">
          Tổng cộng: <strong>{formatCurrency(amount)}</strong>
        </p>
        <div className="payment-options single-vnpay-option">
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
                <i className="fas fa-info-circle"></i> Vui lòng quét mã và hoàn
                tất thanh toán **trong vòng 15 phút** bằng ứng dụng ngân hàng
                của bạn. Sau khi thanh toán thành công, hệ thống sẽ tự động cập
                nhật trạng thái đơn hàng.
              </p>
            </div>
          ) : (
            <p className="qr-loading-message">
              <i className="fas fa-spinner fa-spin"></i> Đang tạo mã QR...
            </p>
          )}
        </div>
        {/* Nút "Thanh toán ngay" đã được bỏ đi */}
      </div>
    </div>
  );
}
