import React, { useEffect, useState } from "react";
import { apiFetch } from "../utils/api"; // Assuming api.js is in utils folder
import Chart from "react-apexcharts"; // For charts, you'll need to install react-apexcharts and apexcharts

// Install them:
// npm install react-apexcharts apexcharts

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

  // --- Chart Configurations ---

  // Monthly Revenue Chart
  const monthlyRevenueOptions = {
    chart: {
      id: "monthly-revenue-chart",
      toolbar: {
        show: false,
      },
    },
    xaxis: {
      categories: Object.keys(monthlyRevenueChart),
      title: {
        text: "Month",
      },
    },
    yaxis: {
      title: {
        text: "Revenue (VND)",
      },
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      curve: "smooth",
    },
    colors: ["#007bff"],
    tooltip: {
      y: {
        formatter: function (val) {
          return val.toLocaleString("vi-VN", {
            style: "currency",
            currency: "VND",
          });
        },
      },
    },
  };
  const monthlyRevenueSeries = [
    {
      name: "Total Revenue",
      data: Object.values(monthlyRevenueChart),
    },
  ];

  // User Role Chart (Pie/Donut)
  const userRoleOptions = {
    chart: {
      id: "user-role-chart",
    },
    labels: Object.keys(userRoleChart),
    responsive: [
      {
        breakpoint: 480,
        options: {
          chart: {
            width: 200,
          },
          legend: {
            position: "bottom",
          },
        },
      },
    ],
    colors: ["#28a745", "#ffc107", "#dc3545"], // Green for Students, Yellow for Teachers, Red for Admins
    legend: {
      position: "right",
    },
  };
  const userRoleSeries = Object.values(userRoleChart);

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
        <h2>Monthly Revenue (Last 12 Months)</h2>
        <div className="chart-wrapper">
          <Chart
            options={monthlyRevenueOptions}
            series={monthlyRevenueSeries}
            type="area"
            height={350}
          />
        </div>
      </section>

      <section className="dashboard-section chart-section">
        <h2>Users by Role</h2>
        <div className="chart-wrapper">
          <Chart
            options={userRoleOptions}
            series={userRoleSeries}
            type="donut"
            width={380}
          />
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
