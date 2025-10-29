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

const PaymentModal = ({ isOpen, onClose, amount, enrollmentId }) => {
  const [qrUrl, setQrUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handlePayment = async () => {
    setLoading(true);
    setErrorMsg("");
    setQrUrl("");

    try {
      const response = await fetch(
        `http://localhost:8080/student/create-vnpay-url?amount=${amount}&orderInfo=Thanh toan don hang&enrollmentId=${enrollmentId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (!response.ok) throw new Error("Không thể tạo URL thanh toán.");

      const data = await response.text();
      console.log("VNPAY URL:", data);

      // Kiểm tra URL trả về
      if (data && data.startsWith("https://")) {
        setQrUrl(data);
      } else {
        setErrorMsg("Lỗi! URL thanh toán không hợp lệ.");
      }
    } catch (error) {
      console.error("Lỗi thanh toán:", error);
      setErrorMsg("Đã xảy ra lỗi khi tạo thanh toán.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="payment-modal-overlay">
      <div className="payment-modal">
        <h2>Thanh toán VNPAY</h2>
        <p>
          Tổng tiền: <strong>{formatCurrency(amount)}</strong>
        </p>

        {loading ? (
          <p>Đang tạo QR...</p>
        ) : qrUrl ? (
          <>
            <QRCodeCanvas value={qrUrl} size={220} />
            <p>Quét mã để thanh toán qua VNPAY</p>
            <a
              href={qrUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="vnpay-link"
            >
              Mở liên kết thanh toán
            </a>
          </>
        ) : (
          <button className="pay-btn" onClick={handlePayment}>
            Tiến hành thanh toán
          </button>
        )}

        {errorMsg && <p className="error-text">{errorMsg}</p>}

        <button className="close-btn" onClick={onClose}>
          Đóng
        </button>
      </div>
    </div>
  );
};

export default PaymentModal;
