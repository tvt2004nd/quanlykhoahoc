import React from "react";
import StudentSidebar from "../components/StudentSidebar";

export default function PaymentHistory() {
  // Logic fetch lịch sử giao dịch từ API (dùng bảng Payment)
  const history = [
    {
      id: 501,
      course: "React chuyên sâu",
      amount: 990000,
      method: "Visa",
      date: "2024-07-20",
    },
    {
      id: 502,
      course: "Lập trình Python",
      amount: 750000,
      method: "MoMo",
      date: "2024-06-05",
    },
    {
      id: 503,
      course: "SQL Cơ bản",
      amount: 300000,
      method: "Chuyển khoản",
      date: "2024-05-12",
    },
  ];

  return (
    <div className="student-content-with-sidebar">
      <StudentSidebar />
      <div className="main-content-area-profile">
        <h1 className="page-title">💵 Lịch sử Giao dịch</h1>
        <p>Xem lại tất cả các giao dịch đã thực hiện để mua khóa học.</p>

        <table
          className="data-table"
          style={{ width: "100%", borderCollapse: "collapse" }}
        >
          <thead>
            <tr style={{ backgroundColor: "#f8f9fa" }}>
              <th>Mã GD</th>
              <th>Khóa học</th>
              <th>Số tiền</th>
              <th>Phương thức</th>
              <th>Ngày GD</th>
            </tr>
          </thead>
          <tbody>
            {history.map((item) => (
              <tr key={item.id} style={{ borderBottom: "1px solid #ddd" }}>
                <td>{item.id}</td>
                <td>{item.course}</td>
                <td>**{item.amount.toLocaleString()} VND**</td>
                <td>{item.method}</td>
                <td>{item.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
