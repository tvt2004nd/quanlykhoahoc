// src/View/admin/pages/AdminPayments.jsx
import React, { useState, useEffect } from "react";
import "./AdminPage.css"; // Dùng chung CSS cho các trang admin nếu có

export default function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Ví dụ dữ liệu giả định
  const dummyPayments = [
    {
      id: "PAY001",
      studentName: "Nguyễn Văn A",
      courseName: "Lập trình React cơ bản",
      amount: "500.000 VND",
      date: "2023-10-26",
      status: "Thành công",
    },
    {
      id: "PAY002",
      studentName: "Trần Thị B",
      courseName: "Thiết kế UI/UX với Figma",
      amount: "750.000 VND",
      date: "2023-10-25",
      status: "Thành công",
    },
    {
      id: "PAY003",
      studentName: "Lê Văn C",
      courseName: "Khoa học dữ liệu với Python",
      amount: "1.200.000 VND",
      date: "2023-10-24",
      status: "Đang chờ",
    },
    {
      id: "PAY004",
      studentName: "Phạm Thị D",
      courseName: "Tiếng Anh giao tiếp",
      amount: "300.000 VND",
      date: "2023-10-23",
      status: "Thành công",
    },
  ];

  useEffect(() => {
    // Trong thực tế, bạn sẽ gọi API ở đây để lấy dữ liệu thanh toán
    const fetchPayments = async () => {
      try {
        setLoading(true);
        // const response = await fetch('/api/admin/payments'); // Ví dụ API endpoint
        // if (!response.ok) {
        //   throw new Error(`HTTP error! status: ${response.status}`);
        // }
        // const data = await response.json();
        // setPayments(data);
        setPayments(dummyPayments); // Dùng dữ liệu giả định
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPayments();
  }, []);

  if (loading)
    return <div className="admin-loading">Đang tải dữ liệu thanh toán...</div>;
  if (error) return <div className="admin-error">Lỗi: {error}</div>;

  return (
    <div className="admin-page-container">
      <h1 className="admin-page-title">Quản lý Thanh toán</h1>
      <div className="admin-table-wrapper">
        <table className="admin-data-table">
          <thead>
            <tr>
              <th>ID Giao dịch</th>
              <th>Học viên</th>
              <th>Khóa học</th>
              <th>Số tiền</th>
              <th>Ngày</th>
              <th>Trạng thái</th>
              <th>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((payment) => (
              <tr key={payment.id}>
                <td>{payment.id}</td>
                <td>{payment.studentName}</td>
                <td>{payment.courseName}</td>
                <td>{payment.amount}</td>
                <td>{payment.date}</td>
                <td>
                  <span
                    className={`payment-status ${
                      payment.status === "Thành công"
                        ? "success"
                        : payment.status === "Đang chờ"
                        ? "pending"
                        : "failed"
                    }`}
                  >
                    {payment.status}
                  </span>
                </td>
                <td>
                  <button className="admin-action-btn view-btn">
                    Xem chi tiết
                  </button>
                  {/* <button className="admin-action-btn edit-btn">Cập nhật</button> */}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
