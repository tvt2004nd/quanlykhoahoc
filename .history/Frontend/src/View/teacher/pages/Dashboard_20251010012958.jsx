import React from "react";

export default function Dashboard() {
  // Tên component giữ là Dashboard, nhưng khi import vào App.js thì đổi tên thành TeacherDashboard
  // Logic fetch thống kê nhanh: tổng số học viên, doanh thu, khóa học đang hoạt động
  const stats = [
    { label: "Tổng Khóa học", value: 5, icon: "📚" },
    { label: "Tổng Học viên", value: 120, icon: "👥" },
    { label: "Doanh thu tháng", value: "25,000,000 VND", icon: "💰" },
  ];

  return (
    <div>
      <h1 className="page-title">👋 Chào mừng, Giảng viên!</h1>
      <p>Tổng quan hoạt động giảng dạy của bạn.</p>

      <div
        className="stats-grid"
        style={{ display: "flex", gap: "20px", marginTop: "20px" }}
      >
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="stat-card"
            style={{
              flex: 1,
              padding: "20px",
              border: "1px solid #ddd",
              borderRadius: "8px",
              background: "#fff",
            }}
          >
            <div style={{ fontSize: "32px" }}>{stat.icon}</div>
            <h3 style={{ margin: "10px 0" }}>{stat.value}</h3>
            <p>{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
