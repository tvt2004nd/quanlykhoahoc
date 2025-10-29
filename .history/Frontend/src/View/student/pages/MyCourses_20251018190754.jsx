import React, { useEffect, useState } from "react";
import StudentSidebar from "../layouts/StudentSidebar"; // Assuming this path is correct
import { apiFetch } from "../../../utils/api,js"; // Assuming this path is correct
import "./MyCourses.css"; // You might need a CSS file for styling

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
        return;
      }

      try {
        // We'll use the new endpoint /student/course/bought
        const courses = await apiFetch("/student/course/bought", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setMyCourses(courses);
      } catch (err) {
        console.error("Lỗi khi lấy danh sách khóa học đã mua:", err);
        setError("Không thể tải danh sách khóa học. Vui lòng thử lại.");
      } finally {
        setLoading(false);
      }
    };

    fetchMyBoughtCourses();
  }, []); // Empty dependency array means this runs once on mount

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
                {/* <th>Ngày đăng ký</th> (If available in Courses object, otherwise omit) */}
                <th>Trạng thái</th>
                {/* You might add a "View Course" button here */}
              </tr>
            </thead>
            <tbody>
              {myCourses.map((course) => (
                <tr key={course.courseId}>
                  <td>{course.courseId}</td>
                  <td>{course.name}</td>
                  <td>{course.price.toLocaleString("vi-VN")} VNĐ</td>
                  <td>{course.category}</td>
                  {/* You'd need to fetch enrollment date if you want to display it per course */}
                  <td>Đã thanh toán</td>{" "}
                  {/* This implies "COMPLETED" status from Enrollment */}
                  {/* Example: Add a button to view course details */}
                  {/* <td>
                    <Link to={`/student/course/${course.courseId}`} className="button-link">Xem khóa học</Link>
                  </td> */}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
