import React, { useState } from "react";

export default function Cart() {
  const [cartItems, setCartItems] = useState([
    { id: 1, courseName: "React từ cơ bản", price: 500000, teacher: "GV A" },
    { id: 2, courseName: "Database Design", price: 800000, teacher: "GV B" },
  ]);

  const subtotal = cartItems.reduce((sum, item) => sum + item.price, 0);

  const handleRemove = (id) => {
    setCartItems(cartItems.filter((item) => item.id !== id));
  };

  const handleCheckout = () => {
    // Logic chuyển sang trang Thanh toán (Payment)
    alert(
      `Tổng tiền ${subtotal.toLocaleString()} VND. Chuyển sang trang thanh toán...`
    );
  };

  return (
    <div>
      <h1 className="page-title">🛒 Giỏ hàng của bạn</h1>

      {cartItems.length === 0 ? (
        <p>
          Giỏ hàng của bạn đang trống. Hãy quay lại trang Khám phá để tìm khóa
          học!
        </p>
      ) : (
        <div className="cart-layout">
          {/* Danh sách sản phẩm */}
          <div className="cart-items-list">
            {cartItems.map((item) => (
              <div key={item.id} className="cart-item-card">
                <h3>{item.courseName}</h3>
                <p>Giáo viên: {item.teacher}</p>
                <p>Giá: **{item.price.toLocaleString()} VND**</p>
                <button
                  onClick={() => handleRemove(item.id)}
                  className="remove-btn"
                  style={{
                    color: "#dc3545",
                    border: "none",
                    background: "none",
                    cursor: "pointer",
                  }}
                >
                  Xóa
                </button>
              </div>
            ))}
          </div>

          {/* Tóm tắt thanh toán */}
          <div className="cart-summary-card">
            <h2>Tóm tắt đơn hàng</h2>
            <div className="summary-line">
              <span>Tổng tiền:</span>
              <strong>{subtotal.toLocaleString()} VND</strong>
            </div>
            <button
              onClick={handleCheckout}
              className="modern-action-btn"
              style={{
                marginTop: "20px",
                width: "100%",
                backgroundColor: "#28a745",
              }}
            >
              Thanh toán ({subtotal.toLocaleString()} VND)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
