import React, { useEffect, useState } from "react";
import { apiFetch } from "../../../utils/api";

// Import and Register Chart.js components
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from "chart.js";
import { Bar, Pie, Line } from "react-chartjs-2";

// Register the components Chart.js needs
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

import "./Dashboard.css"; // Custom styles

// URL ảnh placeholder mặc định
// Đặt ảnh placeholder này trong thư mục 'public' của dự án React
// Ví dụ: public/placeholder-course.jpg
const DEFAULT_COURSE_IMAGE = "/placeholder-course.jpg";

// Hàm trợ giúp để tạo URL ảnh đầy đủ
const getFullImageUrl = (imagePath) => {
  if (!imagePath) {
    return DEFAULT_COURSE_IMAGE;
  }

  // Nếu đường dẫn đã là URL đầy đủ (bắt đầu bằng http/https) thì dùng luôn
  if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
    return imagePath;
  }

  // Nếu đường dẫn là tương đối nhưng không có tiền tố /uploads/
  // hoặc chỉ là tên file (ví dụ: "course123.jpg"), thì thêm base URL của backend và /uploads/
  // Giả định backend chạy ở http://localhost:8080 và phục vụ uploads qua /uploads/
  if (!imagePath.startsWith("/uploads/")) {
    return `http://localhost:8080/uploads/${imagePath}`;
  }

  // Nếu đường dẫn đã có tiền tố /uploads/ (ví dụ: /uploads/course123.jpg)
  // thì thêm base URL của backend
  return `http://localhost:8080${imagePath}`;
};

function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const data = await apiFetch("/admin/statistics/dashboard");
        setDashboardData(data);
      } catch (err) {
        console.error("Failed to fetch dashboard data:", err);
        setError(err.message || "Không thể tải dữ liệu bảng điều khiển.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="admin-dashboard-admin-page">
        Đang tải bảng điều khiển...
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-dashboard-admin-page admin-dashboard-error-message">
        Lỗi: {error}
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="admin-dashboard-admin-page">
        Không có dữ liệu bảng điều khiển nào.
      </div>
    );
  }

  const { overview, monthlyRevenueChart, userRoleChart, topCourses } =
    dashboardData;

  // --- Chart.js Data & Options ---

  // Biểu đồ Doanh thu hàng tháng (Line chart for trend)
  const monthlyRevenueData = {
    labels: Object.keys(monthlyRevenueChart),
    datasets: [
      {
        label: "Tổng Doanh thu",
        data: Object.values(monthlyRevenueChart),
        borderColor: "rgb(75, 192, 192)",
        backgroundColor: "rgba(75, 192, 192, 0.5)",
        tension: 0.4,
        fill: true,
      },
    ],
  };

  const monthlyRevenueOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        labels: {
          font: {
            size: 14,
          },
        },
      },
      title: {
        display: true,
        text: "Doanh thu hàng tháng (12 tháng gần nhất)",
        font: {
          size: 18,
          weight: "bold",
        },
        color: "#333",
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            let label = context.dataset.label || "";
            if (label) {
              label += ": ";
            }
            if (context.parsed.y !== null) {
              label += context.parsed.y.toLocaleString("vi-VN", {
                style: "currency",
                currency: "VND",
              });
            }
            return label;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: "Doanh thu (VND)",
          font: {
            size: 14,
          },
        },
        ticks: {
          // eslint-disable-next-line no-unused-vars
          callback: function (value, _index, _values) {
            return value.toLocaleString("vi-VN");
          },
          font: {
            size: 12,
          },
        },
      },
      x: {
        title: {
          display: true,
          text: "Tháng",
          font: {
            size: 14,
          },
        },
        ticks: {
          font: {
            size: 12,
          },
        },
      },
    },
  };

  // Biểu đồ Vai trò người dùng (Pie)
  const userRoleData = {
    labels: Object.keys(userRoleChart).map((role) => {
      if (role === "STUDENT") return "Học viên";
      if (role === "TEACHER") return "Giáo viên";
      if (role === "ADMIN") return "Quản trị viên";
      return role;
    }),
    datasets: [
      {
        data: Object.values(userRoleChart),
        backgroundColor: [
          "#28a745", // Học viên (Green)
          "#ffc107", // Giáo viên (Yellow)
          "#dc3545", // Quản trị viên (Red)
        ],
        hoverOffset: 4,
      },
    ],
  };

  const userRoleOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "right",
        labels: {
          font: {
            size: 14,
          },
        },
      },
      title: {
        display: true,
        text: "Người dùng theo vai trò",
        font: {
          size: 18,
          weight: "bold",
        },
        color: "#333",
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            let label = context.label || "";
            if (label) {
              label += ": ";
            }
            if (context.parsed !== null) {
              const value = context.parsed;
              const total = context.dataset.data.reduce(
                (acc, curr) => acc + curr,
                0
              );
              const percentage = ((value / total) * 100).toFixed(2);
              label += `${value} (${percentage}%)`;
            }
            return label;
          },
        },
      },
    },
  };

  // Chia overview cards thành 2 hàng
  const overviewCards1 = [
    { title: "Tổng Số Người Dùng", value: overview.totalUsers },
    { title: "Tổng Số Giáo Viên", value: overview.totalTeachers },
    { title: "Tổng Số Học Viên", value: overview.totalStudents },
    { title: "Tổng Số Khóa Học", value: overview.totalCourses },
  ];

  const overviewCards2 = [
    { title: "Tổng Doanh Thu", value: overview.totalRevenue, currency: true },
    {
      title: "Doanh Thu Tháng Hiện Tại",
      value: overview.currentMonthRevenue,
      currency: true,
    },
    {
      title: "Đánh Giá Trung Bình",
      value: overview.averageRating,
      fixed: 2,
      default: "Chưa có",
    },
  ];

  return (
    <div className="admin-dashboard-admin-page admin-dashboard-dashboard-container">
      <h1>Bảng Điều Khiển Quản Trị</h1>
      <p>Chào mừng bạn đến với bảng điều khiển quản trị!</p>

      <section className="admin-dashboard-dashboard-section admin-dashboard-overview-cards">
        <h2>Tổng Quan</h2>
        <div className="admin-dashboard-card-grid admin-dashboard-card-grid-row-1">
          {overviewCards1.map((card, index) => (
            <div className="admin-dashboard-dashboard-card" key={index}>
              <h3>{card.title}</h3>
              <p>{card.value}</p>
            </div>
          ))}
        </div>
        <div className="admin-dashboard-card-grid admin-dashboard-card-grid-row-2">
          {overviewCards2.map((card, index) => (
            <div className="admin-dashboard-dashboard-card" key={index}>
              <h3>{card.title}</h3>
              <p>
                {card.currency
                  ? card.value.toLocaleString("vi-VN", {
                      style: "currency",
                      currency: "VND",
                    })
                  : card.fixed
                  ? card.value
                    ? card.value.toFixed(card.fixed)
                    : card.default
                  : card.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="admin-dashboard-dashboard-section admin-dashboard-chart-row">
        <div className="admin-dashboard-chart-wrapper admin-dashboard-line-chart-wrapper">
          <Line data={monthlyRevenueData} options={monthlyRevenueOptions} />
        </div>
        <div className="admin-dashboard-chart-wrapper admin-dashboard-pie-chart-wrapper">
          <Pie data={userRoleData} options={userRoleOptions} />
        </div>
      </section>

      <section className="admin-dashboard-dashboard-section admin-dashboard-top-courses-section">
        <h2>Top 5 Khóa Học Bán Chạy Nhất</h2>
        <div className="admin-dashboard-table-responsive">
          <table className="admin-dashboard-dashboard-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Ảnh</th>
                <th>Tên Khóa Học</th>
                <th>Giáo Viên</th>
                <th>Lượt Đăng Ký</th>
                <th>Giá</th>
              </tr>
            </thead>
            <tbody>
              {topCourses.map((course, index) => (
                <tr key={course.id}>
                  <td>{index + 1}</td>
                  <td>
                    <img
                      src={getFullImageUrl(course.image)} // Sử dụng hàm getFullImageUrl
                      alt={course.name}
                      className="admin-dashboard-course-thumbnail"
                    />
                  </td>
                  <td>{course.name}</td>
                  <td>{course.teacher}</td>
                  <td>{course.enrollments}</td>
                  <td>
                    {course.price.toLocaleString("vi-VN", {
                      style: "currency",
                      currency: "VND",
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
