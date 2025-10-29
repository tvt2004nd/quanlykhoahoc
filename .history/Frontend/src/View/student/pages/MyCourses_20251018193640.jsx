import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch } from "../../../utils/api";
import "./MyCourses.css"; // Đảm bảo bạn có file CSS này để tạo kiểu cho thẻ

export default function MyCourses() {
  const navigate = useNavigate();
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
        navigate("/login");
        return;
      }

      try {
        const courses = await apiFetch("/student/course/bought", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        // Giả định mỗi course trong mảng trả về có đủ các trường:
        // id, name, description, price, category, image (URL của ảnh), teacherName (tên giáo viên)
        setMyCourses(courses);
      } catch (err) {
        console.error("Lỗi khi lấy danh sách khóa học đã mua:", err);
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
  }, [navigate]);

  if (loading) {
    return (
      <div className="student-main-content-area">
        <h1 className="page-title">🎓 Khóa học của tôi</h1>
        <p>Đang tải danh sách khóa học...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="student-main-content-area">
        <h1 className="page-title">🎓 Khóa học của tôi</h1>
        <p className="error-message">{error}</p>
      </div>
    );
  }

  return (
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
        <div className="course-card-grid">
          {myCourses.map((course) => (
            <div className="course-card" key={course.id}>
              <div className="course-card-image-container">
                {/* Giả định 'image' là tên file ảnh hoặc đường dẫn tương đối */}
                {/* Bạn cần điều chỉnh đường dẫn tuyệt đối đến ảnh của bạn */}
                {/* Ví dụ: Nếu ảnh nằm trong thư mục 'public/images/', thì src có thể là `/images/${course.image}` */}
                {/* Hoặc nếu `course.image` là một URL đầy đủ */}
                <img
                  src={
                    course.image
                      ? `/images/${course.image}`
                      : "/path/to/default-course-image.jpg"
                  }
                  alt={course.name}
                  className="course-card-image"
                />
                {/* Ví dụ với course.image là URL đầy đủ: */}
                {/* <img src={course.image} alt={course.name} className="course-card-image" /> */}
              </div>
              <div className="course-card-content">
                <h3 className="course-card-title">{course.name}</h3>
                {/* Giả sử bạn có thông tin tên giáo viên trong `course.teacherName` */}
                {course.teacherName && (
                  <p className="course-card-teacher">
                    Giảng viên: {course.teacherName}
                  </p>
                )}
                <p className="course-card-description">
                  {/* Cắt bớt mô tả nếu quá dài */}
                  {course.description.length > 100
                    ? course.description.substring(0, 100) + "..."
                    : course.description}
                </p>
                <div className="course-card-meta">
                  <span className="course-card-price">
                    {course.price.toLocaleString("vi-VN")} VNĐ
                  </span>
                  <span className="course-card-category">
                    {course.category}
                  </span>
                </div>
                <Link
                  to={`/student/course/${course.id}`}
                  className="button button-primary course-card-button"
                >
                  Học ngay
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
