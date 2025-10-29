import React, { useEffect /* Bỏ useState không cần thiết */ } from "react";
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
  vnpayUrl, // Nhận prop này
}) {
  // Bỏ các state sau vì chúng không còn cần thiết cho logic hiện tại
  // const [selectedMethod, setSelectedMethod] = useState(null);
  // const [showQr, setShowQr] = useState(false);

  // useEffect này cũng không còn cần nhiều logic phức tạp
  // Nó chỉ cần chạy khi modal đóng để reset, nhưng với cấu trúc hiện tại,
  // Cart.jsx đã đảm bảo reset vnpayUrl mỗi khi mở modal.
  useEffect(() => {
    // Không cần logic nào ở đây nữa nếu bạn muốn giữ cho nó đơn giản
    // và Cart.jsx đã đảm bảo vnpayUrl được reset khi modal đóng/mở.
  }, [isOpen, vnpayUrl]); // Vẫn giữ vnpayUrl trong dependency để React biết khi nào nên re-render nếu vnpayUrl thay đổi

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
