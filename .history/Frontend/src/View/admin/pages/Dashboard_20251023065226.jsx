import React, { useEffect, useState } from "react";
import { apiFetch } from "../../../utils/api"; // Assuming api.js is in utils folder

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
  PointElement, // For line charts if you add them later
  LineElement, // For line charts if you add them later
} from "chart.js";
import { Bar, Pie, Line } from "react-chartjs-2"; // Import Line if you decide to use it for monthly revenue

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
  LineElement // Register LineElement as we'll use a Line chart for monthly revenue
);

// You might want to create a Dashboard.css file for better styling
import "./Dashboard.css"; // Create this file for custom styles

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
        setError(err.message || "Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return <div className="admin-page">Loading dashboard...</div>;
  }

  if (error) {
    return <div className="admin-page error-message">Error: {error}</div>;
  }

  if (!dashboardData) {
    return <div className="admin-page">No dashboard data available.</div>;
  }

  const { overview, monthlyRevenueChart, userRoleChart, topCourses } =
    dashboardData;

  // --- Chart.js Data & Options ---

  // Monthly Revenue Chart (using Line chart for trend)
  const monthlyRevenueData = {
    labels: Object.keys(monthlyRevenueChart),
    datasets: [
      {
        label: "Total Revenue",
        data: Object.values(monthlyRevenueChart),
        borderColor: "rgb(75, 192, 192)",
        backgroundColor: "rgba(75, 192, 192, 0.5)",
        tension: 0.4, // Makes the line curved
        fill: true, // Fills the area under the line
      },
    ],
  };

  const monthlyRevenueOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: "top",
      },
      title: {
        display: true,
        text: "Monthly Revenue (Last 12 Months)",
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
          text: "Revenue (VND)",
        },
        ticks: {
          callback: function (value, index, values) {
            return value.toLocaleString("vi-VN"); // Format y-axis ticks
          },
        },
      },
      x: {
        title: {
          display: true,
          text: "Month",
        },
      },
    },
  };

  // User Role Chart (Pie)
  const userRoleData = {
    labels: Object.keys(userRoleChart),
    datasets: [
      {
        data: Object.values(userRoleChart),
        backgroundColor: [
          "#28a745", // Students (Green)
          "#ffc107", // Teachers (Yellow)
          "#dc3545", // Admins (Red)
        ],
        hoverOffset: 4,
      },
    ],
  };

  const userRoleOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: "right", // Changed to right for better visibility next to the pie
      },
      title: {
        display: true,
        text: "Users by Role",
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
      },
    },
  };

  return (
    <div className="admin-page dashboard-container">
      <h1>Admin Dashboard</h1>
      <p>Welcome to the admin dashboard!</p>

      <section className="dashboard-section overview-cards">
        <h2>Overview</h2>
        <div className="card-grid">
          <div className="dashboard-card">
            <h3>Total Users</h3>
            <p>{overview.totalUsers}</p>
          </div>
          <div className="dashboard-card">
            <h3>Total Teachers</h3>
            <p>{overview.totalTeachers}</p>
          </div>
          <div className="dashboard-card">
            <h3>Total Students</h3>
            <p>{overview.totalStudents}</p>
          </div>
          <div className="dashboard-card">
            <h3>Total Courses</h3>
            <p>{overview.totalCourses}</p>
          </div>
          <div className="dashboard-card">
            <h3>Total Revenue</h3>
            <p>
              {overview.totalRevenue.toLocaleString("vi-VN", {
                style: "currency",
                currency: "VND",
              })}
            </p>
          </div>
          <div className="dashboard-card">
            <h3>Current Month Revenue</h3>
            <p>
              {overview.currentMonthRevenue.toLocaleString("vi-VN", {
                style: "currency",
                currency: "VND",
              })}
            </p>
          </div>
          <div className="dashboard-card">
            <h3>Average Rating</h3>
            <p>
              {overview.averageRating
                ? overview.averageRating.toFixed(2)
                : "N/A"}
            </p>
          </div>
        </div>
      </section>

      <section className="dashboard-section chart-section">
        {/* Using Line chart for monthly revenue trend */}
        <div className="chart-wrapper">
          <Line data={monthlyRevenueData} options={monthlyRevenueOptions} />
        </div>
      </section>

      <section className="dashboard-section chart-section user-role-chart-section">
        <div className="chart-wrapper pie-chart-wrapper">
          <Pie data={userRoleData} options={userRoleOptions} />
        </div>
      </section>

      <section className="dashboard-section top-courses-section">
        <h2>Top 5 Best-Selling Courses</h2>
        <div className="table-responsive">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Image</th>
                <th>Course Name</th>
                <th>Teacher</th>
                <th>Enrollments</th>
                <th>Price</th>
              </tr>
            </thead>
            <tbody>
              {topCourses.map((course, index) => (
                <tr key={course.id}>
                  <td>{index + 1}</td>
                  <td>
                    {course.image && (
                      <img
                        src={course.image}
                        alt={course.name}
                        className="course-thumbnail"
                      />
                    )}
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
