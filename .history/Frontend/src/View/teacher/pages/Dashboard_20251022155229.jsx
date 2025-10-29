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
} from "chart.js";
import { Bar, Pie } from "react-chartjs-2";
import "./Dashboard.css"; // Tạo file CSS này để thêm style cho dashboard

// Đăng ký các thành phần cần thiết của Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement // Cần cho biểu đồ Pie
);

export default function Dashboard() {
  const [totalCourses, setTotalCourses] = useState(0);
  const [totalStudents, setTotalStudents] = useState(0);
  const [totalRevenueMonthly, setTotalRevenueMonthly] = useState({});
  const [totalStudentMonthly, setTotalStudentMonthly] = useState({});
  const [totalStudentByCourse, setTotalStudentByCourse] = useState({});
  const [averageRatingByCourse, setAverageRatingByCourse] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch tổng số khóa học
        const courses = await apiFetch("/dashboard/teacher/total-course");
        setTotalCourses(courses);

        // Fetch tổng số học viên
        const students = await apiFetch("/dashboard/teacher/total-student");
        setTotalStudents(students);

        // Fetch doanh thu theo tháng
        const revenue = await apiFetch(
          "/dashboard/teacher/total-revenue-monthly"
        );
        setTotalRevenueMonthly(revenue);

        // Fetch học viên theo tháng
        const studentsMonthly = await apiFetch(
          "/dashboard/teacher/total-student-monthly"
        );
        setTotalStudentMonthly(studentsMonthly);

        // Fetch học viên theo khóa học
        const studentsByCourse = await apiFetch(
          "/dashboard/teacher/total-student-by-course"
        );
        setTotalStudentByCourse(studentsByCourse);

        // Fetch điểm trung bình theo khóa học
        const avgRatingByCourse = await apiFetch(
          "/dashboard/teacher/average-rating-by-course"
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
  }, []);

  if (loading) {
    return <div className="dashboard-loading">Đang tải dữ liệu...</div>;
  }

  if (error) {
    return <div className="dashboard-error">{error}</div>;
  }

  // Chuyển đổi dữ liệu doanh thu tháng cho biểu đồ
  const revenueChartData = {
    labels: Object.keys(totalRevenueMonthly).map(
      (monthNum) => `Tháng ${monthNum}`
    ),
    datasets: [
      {
        label: "Doanh thu (VND)",
        data: Object.values(totalRevenueMonthly),
        backgroundColor: "rgba(75, 192, 192, 0.6)",
        borderColor: "rgba(75, 192, 192, 1)",
        borderWidth: 1,
      },
    ],
  };

  const revenueChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: "top",
      },
      title: {
        display: true,
        text: "Doanh thu hàng tháng",
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: "Doanh thu (VND)",
        },
        ticks: {
          callback: function (value) {
            return value.toLocaleString("vi-VN") + " VND";
          },
        },
      },
    },
  };

  // Chuyển đổi dữ liệu học viên theo tháng cho biểu đồ
  const studentMonthlyChartData = {
    labels: Object.keys(totalStudentMonthly).map(
      (monthNum) => `Tháng ${monthNum}`
    ),
    datasets: [
      {
        label: "Số lượng học viên",
        data: Object.values(totalStudentMonthly),
        backgroundColor: "rgba(153, 102, 255, 0.6)",
        borderColor: "rgba(153, 102, 255, 1)",
        borderWidth: 1,
      },
    ],
  };

  const studentMonthlyChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: "top",
      },
      title: {
        display: true,
        text: "Số lượng học viên đăng ký mới hàng tháng",
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: "Số học viên",
        },
        ticks: {
          stepSize: 1, // Đảm bảo số nguyên
        },
      },
    },
  };

  // Chuyển đổi dữ liệu học viên theo khóa học cho biểu đồ Pie
  const studentByCoursePieData = {
    labels: Object.keys(totalStudentByCourse),
    datasets: [
      {
        label: "Số lượng học viên",
        data: Object.values(totalStudentByCourse),
        backgroundColor: [
          "rgba(255, 99, 132, 0.6)",
          "rgba(54, 162, 235, 0.6)",
          "rgba(255, 206, 86, 0.6)",
          "rgba(75, 192, 192, 0.6)",
          "rgba(153, 102, 255, 0.6)",
          "rgba(255, 159, 64, 0.6)",
        ],
        borderColor: [
          "rgba(255, 99, 132, 1)",
          "rgba(54, 162, 235, 1)",
          "rgba(255, 206, 86, 1)",
          "rgba(75, 192, 192, 1)",
          "rgba(153, 102, 255, 1)",
          "rgba(255, 159, 64, 1)",
        ],
        borderWidth: 1,
      },
    ],
  };

  const studentByCoursePieOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: "right", // Đặt legend sang phải
      },
      title: {
        display: true,
        text: "Phân bổ học viên theo khóa học",
      },
    },
  };

  // Chuyển đổi dữ liệu đánh giá trung bình theo khóa học cho biểu đồ Bar
  const averageRatingByCourseChartData = {
    labels: Object.keys(averageRatingByCourse),
    datasets: [
      {
        label: "Điểm đánh giá trung bình",
        data: Object.values(averageRatingByCourse),
        backgroundColor: "rgba(255, 159, 64, 0.6)",
        borderColor: "rgba(255, 159, 64, 1)",
        borderWidth: 1,
      },
    ],
  };

  const averageRatingByCourseChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: "top",
      },
      title: {
        display: true,
        text: "Điểm đánh giá trung bình theo khóa học",
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 5, // Điểm đánh giá tối đa là 5
        title: {
          display: true,
          text: "Điểm trung bình",
        },
      },
    },
  };

  const stats = [
    { label: "Tổng Khóa học", value: totalCourses, icon: "📚" },
    { label: "Tổng Học viên", value: totalStudents, icon: "👥" },
    {
      label: "Doanh thu tháng (hiện tại)",
      value: `${(
        Object.values(totalRevenueMonthly)[new Date().getMonth()] || 0
      ).toLocaleString("vi-VN")} VND`,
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
