import React, { useEffect, useState } from "react";
import "./PaymentModal.css"; // Đảm bảo đường dẫn này đúng

// Thay đổi dòng import này
// Cố gắng import default, nếu không được thì thử { QRCode } hoặc * as QRCode
// Dựa trên lỗi trước đó, có vẻ nó không phải là default export và cũng không phải named export 'QRCode' trực tiếp.
// Chúng ta sẽ thử cách phổ biến khi thư viện Vite hoặc Babel gặp vấn đề với default export.
// Cách import này thường hoạt động với các module không có default export rõ ràng hoặc có vấn đề với transpilation.
import QRCodeComponent from "qrcode.react"; // Đổi tên để tránh nhầm lẫn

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
  onSelectMethod,
  amount,
}) {
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [qrCodeData, setQrCodeData] = useState("");
  const [showQr, setShowQr] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setSelectedMethod(null);
      setQrCodeData("");
      setShowQr(false);
    }
  }, [isOpen]);

  const handleMethodClick = (method) => {
    setSelectedMethod(method);
    if (method === "vnpay") {
      // Giả lập dữ liệu QR cho VNPay, trong thực tế sẽ lấy từ backend
      // Để demo, chúng ta có thể tạo một URL giả hoặc một chuỗi bất kỳ
      // (Trong bài này, chúng ta sẽ redirect thẳng đến VNPay, QR chỉ để minh họa)
      const demoVnPayUrl = `https://sandbox.vnpayment.vn/paymentv2/vpcpay.html?vnp_Amount=${
        amount * 100
      }&vnp_BankCode=NCB&vnp_Command=pay&vnp_CreateDate=20240101120000&vnp_CurrCode=VND&vnp_IpAddr=127.0.0.1&vnp_Locale=vn&vnp_OrderInfo=Thanh%20toan%20don%20hang%20demo&vnp_OrderType=other&vnp_ReturnUrl=http://localhost:5173/cart&vnp_TmnCode=DEMOV210&vnp_TxnRef=TEST_ORDER_12345&vnp_Version=2.1.0&vnp_SecureHash=... (Đây là chuỗi demo, thực tế cần hash đúng)`;
      setQrCodeData(demoVnPayUrl); // Đây chỉ là demo, thực tế sẽ là URL từ backend
      setShowQr(true);
    } else {
      setShowQr(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose}>
          &times;
        </button>
        <h2>Chọn Phương Thức Thanh Toán</h2>
        <p className="modal-total-amount">
          Tổng cộng: <strong>{formatCurrency(amount)}</strong>
        </p>

        <div className="payment-options">
          <div
            className={`payment-option-card ${
              selectedMethod === "vnpay" ? "selected" : ""
            }`}
            onClick={() => handleMethodClick("vnpay")}
          >
            <img
              src="https://static.vnpayment.vn/vnpay-logo.svg"
              alt="VNPay Logo"
            />
            <span>VNPay</span>
          </div>
          <div
            className={`payment-option-card ${
              selectedMethod === "momo" ? "selected" : ""
            }`}
            onClick={() => handleMethodClick("momo")}
          >
            <img
              src="https://upload.wikimedia.org/wikipedia/vi/f/fe/MoMo_Logo.png"
              alt="Momo Logo"
            />
            <span>Momo (Đang phát triển)</span>
          </div>
          <div
            className={`payment-option-card ${
              selectedMethod === "bank_transfer" ? "selected" : ""
            }`}
            onClick={() => handleMethodClick("bank_transfer")}
          >
            <i className="fas fa-university"></i>
            <span>Chuyển khoản Ngân hàng (Đang phát triển)</span>
          </div>
        </div>

        {selectedMethod === "vnpay" && showQr && (
          <div className="qr-code-section">
            <h3>Quét mã QR để thanh toán qua VNPay</h3>
            {qrCodeData ? (
              <div className="qr-wrapper">
                {/* Sử dụng component đã đổi tên ở đây */}
                <QRCodeComponent
                  value={qrCodeData}
                  size={256}
                  level="H"
                  includeMargin={true}
                />
                <p className="qr-note">
                  Hoặc click vào "Thanh toán ngay" để chuyển hướng.
                </p>
              </div>
            ) : (
              <p>Đang tạo mã QR...</p>
            )}
          </div>
        )}

        <button
          className="modal-action-btn"
          onClick={() => onSelectMethod(selectedMethod)}
          disabled={!selectedMethod}
        >
          {selectedMethod === "vnpay" ? "Thanh toán ngay (VNPay)" : "Tiếp tục"}
        </button>
      </div>
    </div>
  );
}
