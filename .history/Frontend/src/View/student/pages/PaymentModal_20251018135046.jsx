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
  vnpayUrl, // Prop chứa URL thanh toán VNPay từ backend (bây giờ có thể là bất cứ chuỗi nào)
}) {
  useEffect(() => {
    // Log khi vnpayUrl thay đổi để debug
    if (vnpayUrl) {
      console.log("PaymentModal received vnpayUrl:", vnpayUrl);
    }
  }, [vnpayUrl]);

  if (!isOpen) return null;

  const openInNewTab = () => {
    try {
      const url = vnpayUrl;
      if (!url) return;
      // Nếu url thực là JSON string, thử parse
      if (url.trim().startsWith("{")) {
        try {
          const parsed = JSON.parse(url);
          window.open(parsed.paymentUrl || parsed.url || url, "_blank");
          return;
        } catch {
          /* empty */
        }
      }
      window.open(url, "_blank");
    } catch (err) {
      console.error("Không thể mở link VNPay:", err);
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(vnpayUrl);
      alert("Đã sao chép link thanh toán vào clipboard.");
    } catch {
      alert("Không thể sao chép link tự động. Hãy copy thủ công: " + vnpayUrl);
    }
  };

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
            {/* đổi sang logo local nếu bạn muốn */}
            <img
              src="/assets/vnpay-logo.svg"
              alt="VNPay Logo"
              style={{ width: 80, height: "auto" }}
            />
            <span>Thanh toán VNPay</span>
          </div>
        </div>

        <div className="qr-code-section">
          <h3>Sử dụng ứng dụng ngân hàng hoặc VNPay để quét mã</h3>

          {vnpayUrl ? (
            <div className="qr-wrapper">
              {/* QR */}
              <QRCodeCanvas
                value={vnpayUrl}
                size={320}
                level="H"
                includeMargin={true}
              />

              {/* Hiện URL thô để debug + nút mở / copy */}
              <div style={{ marginTop: 12, wordBreak: "break-all" }}>
                <strong>URL (raw):</strong>
                <div
                  style={{
                    background: "#f6f6f6",
                    padding: "8px",
                    borderRadius: 6,
                  }}
                >
                  <small>{vnpayUrl}</small>
                </div>
                <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
                  <button onClick={openInNewTab} className="modern-action-btn">
                    Mở VNPay trong tab mới
                  </button>
                  <button onClick={copyLink} className="modern-action-btn">
                    Sao chép link
                  </button>
                </div>
                <p className="qr-note" style={{ marginTop: 10 }}>
                  <i className="fas fa-info-circle"></i> Nếu quét QR báo lỗi,
                  bạn hãy thử <strong>Mở VNPay trong tab mới</strong> để xem
                  message chi tiết từ VNPay hoặc kiểm tra Network → Response của
                  request create-vnpay-url.
                </p>
              </div>
            </div>
          ) : (
            <p className="qr-loading-message">
              <i className="fas fa-spinner fa-spin"></i> Đang tạo mã QR...
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
