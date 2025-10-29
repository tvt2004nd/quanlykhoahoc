import React, { useState, useEffect } from "react";
import { apiFetch } from "../../../utils/api"; // Đảm bảo đường dẫn đúng
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement, // Thêm PointElement cho các loại biểu đồ có điểm
  LineElement, // Thêm LineElement nếu bạn dùng biểu đồ đường
} from "chart.js";
import { Bar, Pie } from "react-chartjs-2"; // Không dùng Line ở đây, chỉ Bar và Pie
import "./Dashboard.css"; // Đảm bảo đường dẫn đúng đến file CSS

// Đăng ký các thành phần cần thiết của Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement // Dù không dùng Line chart trực tiếp, LineElement có thể hữu ích cho tooltips của Bar/CategoryScale
);

export default function Dashboard() {
  const [totalCourses, setTotalCourses] = useState(0);
  const [totalStudents, setTotalStudents] = useState(0);
  const [totalRevenueMonthly, setTotalRevenueMonthly] = useState({});
  const [totalStudentMonthly, setTotalStudentMonthly] = useState({});
  const [totalStudentByCourse, setTotalStudentByCourse] = useState({});
  const [averageRatingByCourse, setAverageRatingByCourse] = useState({});
  const [totalOverallRevenue, setTotalOverallRevenue] = useState(0); // State cho tổng doanh thu chung
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch tổng số khóa học
        const courses = await apiFetch("/dashboard/total-course"); // Changed API endpoint
        setTotalCourses(courses);

        // Fetch tổng số học viên
        const students = await apiFetch("/dashboard/total-student"); // Changed API endpoint
        setTotalStudents(students);

        // Fetch tổng doanh thu chung
        const overallRevenue = await apiFetch(
          "/dashboard/total-overall-revenue" // Changed API endpoint
        );
        // Đảm bảo giá trị là số và không null
        setTotalOverallRevenue(
          typeof overallRevenue === "number" ? overallRevenue : 0
        );

        // Fetch doanh thu theo tháng
        const revenue = await apiFetch(
          "/dashboard/total-revenue-monthly" // Changed API endpoint
        );
        setTotalRevenueMonthly(revenue);

        // Fetch học viên theo tháng
        const studentsMonthly = await apiFetch(
          "/dashboard/total-student-monthly" // Changed API endpoint
        );
        setTotalStudentMonthly(studentsMonthly);

        // Fetch học viên theo khóa học
        const studentsByCourse = await apiFetch(
          "/dashboard/total-student-by-course" // Changed API endpoint
        );
        setTotalStudentByCourse(studentsByCourse);

        // Fetch điểm trung bình theo khóa học
        const avgRatingByCourse = await apiFetch(
          "/dashboard/average-rating-by-course" // Changed API endpoint
        );
        setAverageRatingByCourse(avgRatingByCourse);
      } catch (err) {
        console.error("Lỗi khi tải dữ liệu dashboard:", err);
        setError("Không thể tải dữ liệu. Vui lòng thử lại.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []); // [] đảm bảo useEffect chỉ chạy một lần khi component mount

  if (loading) {
    return <div className="dashboard-loading">Đang tải dữ liệu...</div>;
  }

  if (error) {
    return <div className="dashboard-error">{error}</div>;
  }

  // Helper function to format currency
  const formatCurrency = (value) => {
    if (typeof value !== "number") value = 0; // Đảm bảo là số để tránh lỗi format
    return value.toLocaleString("vi-VN", {
      style: "currency",
      currency: "VND",
    });
  };

  // Lấy doanh thu của tháng hiện tại (nếu có)
  const currentMonthIndex = new Date().getMonth() + 1; // getMonth() trả về 0-11
  const currentMonthRevenue = totalRevenueMonthly[currentMonthIndex] || 0;

  // --- Cấu hình dữ liệu và tùy chọn cho biểu đồ Doanh thu hàng tháng ---
  const revenueChartData = {
    labels: Array.from({ length: 12 }, (_, i) => `Tháng ${i + 1}`), // Luôn hiển thị 12 tháng
    datasets: [
      {
        label: "Doanh thu",
        // Map data để đảm bảo đúng thứ tự với labels 1-12
        data: Array.from(
          { length: 12 },
          (_, i) => totalRevenueMonthly[i + 1] || 0
        ),
        backgroundColor: "rgba(75, 192, 192, 0.7)", // Màu nền thanh
        borderColor: "rgba(75, 192, 192, 1)", // Màu viền thanh
        borderWidth: 1,
        borderRadius: 4, // Bo tròn góc thanh bar
      },
    ],
  };

  const revenueChartOptions = {
    responsive: true,
    maintainAspectRatio: false, // Quan trọng để biểu đồ có thể tự co giãn trong flex container
    plugins: {
      legend: {
        position: "top", // Vị trí của legend (chú giải)
        labels: {
          font: {
            size: 14, // Kích thước chữ legend
          },
          color: "#333", // Màu chữ legend
        },
      },
      title: {
        display: true,
        text: "Doanh thu hàng tháng",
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
              label += formatCurrency(context.parsed.y);
            }
            return label;
          },
        },
        backgroundColor: "rgba(0,0,0,0.8)",
        titleColor: "#fff",
        bodyColor: "#fff",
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
            weight: "bold",
          },
          color: "#555",
        },
        ticks: {
          callback: function (value) {
            return formatCurrency(value);
          },
          color: "#666",
        },
        grid: {
          color: "rgba(0,0,0,0.05)", // Màu grid mờ
        },
      },
      x: {
        title: {
          display: true,
          text: "Tháng",
          font: {
            size: 14,
            weight: "bold",
          },
          color: "#555",
        },
        ticks: {
          color: "#666",
        },
        grid: {
          display: false, // Tắt grid dọc
        },
      },
    },
  };

  // --- Cấu hình dữ liệu và tùy chọn cho biểu đồ Số lượng học viên hàng tháng ---
  const studentMonthlyChartData = {
    labels: Array.from({ length: 12 }, (_, i) => `Tháng ${i + 1}`), // Luôn hiển thị 12 tháng
    datasets: [
      {
        label: "Số lượng học viên",
        // Map data để đảm bảo đúng thứ tự với labels 1-12
        data: Array.from(
          { length: 12 },
          (_, i) => totalStudentMonthly[i + 1] || 0
        ),
        backgroundColor: "rgba(153, 102, 255, 0.7)",
        borderColor: "rgba(153, 102, 255, 1)",
        borderWidth: 1,
        borderRadius: 4,
      },
    ],
  };

  const studentMonthlyChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        labels: { font: { size: 14 }, color: "#333" },
      },
      title: {
        display: true,
        text: "Số lượng học viên đăng ký mới hàng tháng",
        font: { size: 18, weight: "bold" },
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
              label += context.parsed.y;
            }
            return label;
          },
        },
        backgroundColor: "rgba(0,0,0,0.8)",
        titleColor: "#fff",
        bodyColor: "#fff",
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: "Số học viên",
          font: { size: 14, weight: "bold" },
          color: "#555",
        },
        ticks: {
          stepSize: 1, // Đảm bảo số nguyên
          color: "#666",
        },
        grid: {
          color: "rgba(0,0,0,0.05)",
        },
      },
      x: {
        title: {
          display: true,
          text: "Tháng",
          font: { size: 14, weight: "bold" },
          color: "#555",
        },
        ticks: {
          color: "#666",
        },
        grid: {
          display: false,
        },
      },
    },
  };

  // --- Cấu hình dữ liệu và tùy chọn cho biểu đồ Phân bổ học viên theo khóa học (Pie) ---
  const studentByCoursePieData = {
    labels: Object.keys(totalStudentByCourse),
    datasets: [
      {
        label: "Số lượng học viên",
        data: Object.values(totalStudentByCourse),
        backgroundColor: [
          "rgba(255, 99, 132, 0.7)", // Đỏ hồng
          "rgba(54, 162, 235, 0.7)", // Xanh dương
          "rgba(255, 206, 86, 0.7)", // Vàng
          "rgba(75, 192, 192, 0.7)", // Xanh ngọc
          "rgba(153, 102, 255, 0.7)", // Tím
          "rgba(255, 159, 64, 0.7)", // Cam
          "rgba(199, 199, 199, 0.7)", // Xám nhạt
          "rgba(83, 102, 255, 0.7)", // Xanh tím
          "rgba(231, 233, 237, 0.7)", // Xám rất nhạt
        ],
        borderColor: [
          "rgba(255, 99, 132, 1)",
          "rgba(54, 162, 235, 1)",
          "rgba(255, 206, 86, 1)",
          "rgba(75, 192, 192, 1)",
          "rgba(153, 102, 255, 1)",
          "rgba(255, 159, 64, 1)",
          "rgba(199, 199, 199, 1)",
          "rgba(83, 102, 255, 1)",
          "rgba(231, 233, 237, 1)",
        ],
        borderWidth: 1,
      },
    ],
  };

  const studentByCoursePieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "right", // Đặt legend sang phải
        labels: { font: { size: 14 }, color: "#333" },
      },
      title: {
        display: true,
        text: "Phân bổ học viên theo khóa học",
        font: { size: 18, weight: "bold" },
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
              label += context.parsed;
            }
            return label;
          },
        },
        backgroundColor: "rgba(0,0,0,0.8)",
        titleColor: "#fff",
        bodyColor: "#fff",
      },
    },
  };

  // --- Cấu hình dữ liệu và tùy chọn cho biểu đồ Điểm đánh giá trung bình theo khóa học (Bar) ---
  const averageRatingByCourseChartData = {
    labels: Object.keys(averageRatingByCourse),
    datasets: [
      {
        label: "Điểm đánh giá trung bình",
        data: Object.values(averageRatingByCourse),
        backgroundColor: "rgba(255, 159, 64, 0.7)", // Cam
        borderColor: "rgba(255, 159, 64, 1)",
        borderWidth: 1,
        borderRadius: 4,
      },
    ],
  };

  const averageRatingByCourseChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        labels: { font: { size: 14 }, color: "#333" },
      },
      title: {
        display: true,
        text: "Điểm đánh giá trung bình theo khóa học",
        font: { size: 18, weight: "bold" },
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
              label += context.parsed.y.toFixed(2); // Làm tròn 2 chữ số thập phân
            }
            return label;
          },
        },
        backgroundColor: "rgba(0,0,0,0.8)",
        titleColor: "#fff",
        bodyColor: "#fff",
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 5, // Điểm đánh giá tối đa là 5
        title: {
          display: true,
          text: "Điểm trung bình",
          font: { size: 14, weight: "bold" },
          color: "#555",
        },
        ticks: {
          stepSize: 0.5, // Bước nhảy 0.5 điểm
          color: "#666",
        },
        grid: {
          color: "rgba(0,0,0,0.05)",
        },
      },
      x: {
        title: {
          display: true,
          text: "Khóa học",
          font: { size: 14, weight: "bold" },
          color: "#555",
        },
        ticks: {
          color: "#666",
        },
        grid: {
          display: false,
        },
      },
    },
  };

  // --- Dữ liệu cho các thẻ thống kê tổng quan ---
  const stats = [
    { label: "Tổng Khóa học", value: totalCourses, icon: "📚" },
    { label: "Tổng Học viên", value: totalStudents, icon: "👥" },
    {
      label: "Doanh thu tháng này",
      value: formatCurrency(currentMonthRevenue),
      icon: "📈",
    },
    {
      label: "Tổng doanh thu",
      value: formatCurrency(totalOverallRevenue),
      icon: "💰",
    },
  ];

  return (
    <div className="dashboard-container">
      <h1 className="page-title">👋 Chào mừng, Giảng viên!</h1>
      <p className="page-description">Tổng quan hoạt động giảng dạy của bạn.</p>

      <div className="stats-grid">
        {stats.map((stat) => (
          <div key={stat.label} className="stat-card">
            <div className="stat-icon">{stat.icon}</div>
            <h3 className="stat-value">{stat.value}</h3>
            <p className="stat-label">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <Bar options={revenueChartOptions} data={revenueChartData} />
        </div>
        <div className="chart-card">
          <Bar
            options={studentMonthlyChartOptions}
            data={studentMonthlyChartData}
          />
        </div>
        <div className="chart-card">
          <Pie
            options={studentByCoursePieOptions}
            data={studentByCoursePieData}
          />
        </div>
        <div className="chart-card">
          <Bar
            options={averageRatingByCourseChartOptions}
            data={averageRatingByCourseChartData}
          />
        </div>
      </div>
    </div>
  );
}
