import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom"; // Import Link
import StudentSidebar from "../layouts/StudentSidebar";
import { apiFetch } from "../../../utils/api";
import "./MyCourses.css";

export default function MyCourses() {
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
        // Consider redirecting to login if there's no token and it's a protected route
        // navigate('/login');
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
        setError("Không thể tải danh sách khóa học. Vui lòng thử lại.");
        // More specific error handling could be added here if needed
      } finally {
        setLoading(false);
      }
    };

    fetchMyBoughtCourses();
  }, []);

  if (loading) {
    return (
      <div className="student-content-with-sidebar">
        <StudentSidebar />
        <div className="main-content-area-profile">
          <h1 className="page-title">🎓 Khóa học của tôi</h1>
          <p>Đang tải danh sách khóa học...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="student-content-with-sidebar">
        <StudentSidebar />
        <div className="main-content-area-profile">
          <h1 className="page-title">🎓 Khóa học của tôi</h1>
          <p className="error-message" style={{ color: "red" }}>
            {error}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="student-content-with-sidebar">
      <StudentSidebar />
      <div className="main-content-area-profile">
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
                <th>Thao tác</th> {/* New header for actions */}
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
                    {/* Link to the course detail page */}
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
    </div>
  );
}
