import React, { useEffect, useState } from "react";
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
  // onSelectMethod, // Không cần nữa vì chỉ có 1 phương thức
  amount,
  vnpayUrl, // Nhận prop này
}) {
  // const [selectedMethod, setSelectedMethod] = useState(null); // Không cần nữa
  // const [showQr, setShowQr] = useState(false); // Có thể ẩn đi nếu luôn hiển thị QR

  useEffect(() => {
    // Khi modal mở và có vnpayUrl, không cần chọn phương thức, chỉ hiển thị QR
    // Logic này sẽ được Cart.jsx đảm bảo bằng việc truyền vnpayUrl khi mở modal
  }, [isOpen, vnpayUrl]); // vnpayUrl vẫn cần trong dependency để re-render nếu URL thay đổi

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

        {/* Phương thức VNPay duy nhất, luôn hiển thị */}
        <div className="payment-options single-vnpay">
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
                size={300} // Kích thước lớn hơn
                level="H"
                includeMargin={true}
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
              window.location.href = vnpayUrl; // Chuyển hướng khi nhấn "Thanh toán ngay"
            }
          }}
          disabled={!vnpayUrl}
        >
          Thanh toán ngay (VNPay)
        </button>
      </div>
    </div>
  );
}
