// src/View/student/pages/MyCourses.js
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom"; // Import useNavigate as well if you want to redirect
// import StudentSidebar from "../layouts/StudentSidebar"; // REMOVE THIS LINE
import { apiFetch } from "../../../utils/api";
import "./MyCourses.css";

export default function MyCourses() {
  const navigate = useNavigate(); // Initialize useNavigate
  const [myCourses, setMyCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMyBoughtCourses = async () => {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("token");

      if (!token) {
        setError("Bạn cần đăng nhập để xem khóa học của mình.");
        setLoading(false);
        navigate("/login"); // Redirect to login if no token
        return;
      }

      try {
        const courses = await apiFetch("/student/course/bought", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setMyCourses(courses);
      } catch (err) {
        console.error("Lỗi khi lấy danh sách khóa học đã mua:", err);
        // Check for specific error status if you want to differentiate
        if (err.response && err.response.status === 401) {
          setError("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
          localStorage.removeItem("token");
          navigate("/login");
        } else {
          setError("Không thể tải danh sách khóa học. Vui lòng thử lại.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchMyBoughtCourses();
  }, [navigate]); // Add navigate to dependency array

  if (loading) {
    return (
      // Changed class from student-content-with-sidebar to student-main-content-area
      <div className="student-main-content-area">
        <h1 className="page-title">🎓 Khóa học của tôi</h1>
        <p>Đang tải danh sách khóa học...</p>
      </div>
    );
  }

  if (error) {
    return (
      // Changed class
      <div className="student-main-content-area">
        <h1 className="page-title">🎓 Khóa học của tôi</h1>
        <p className="error-message">{error}</p>
      </div>
    );
  }

  return (
    // Changed class to match the layout's content area
    <div className="student-main-content-area">
      <h1 className="page-title">🎓 Khóa học của tôi</h1>
      <p>
        Đây là danh sách các khóa học bạn đã đăng ký và thanh toán thành công.
      </p>

      {myCourses.length === 0 ? (
        <p>
          Bạn chưa đăng ký khóa học nào. Hãy khám phá các khóa học của chúng
          tôi!
        </p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Tên khóa học</th>
              <th>Giá</th>
              <th>Danh mục</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {myCourses.map((course) => (
              <tr key={course.courseId}>
                <td>{course.courseId}</td>
                <td>{course.name}</td>
                <td>{course.price.toLocaleString("vi-VN")} VNĐ</td>
                <td>{course.category}</td>
                <td>Đã thanh toán</td>
                <td>
                  <Link
                    to={`/student/course/${course.courseId}`}
                    className="button-link"
                  >
                    Xem khóa học
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
