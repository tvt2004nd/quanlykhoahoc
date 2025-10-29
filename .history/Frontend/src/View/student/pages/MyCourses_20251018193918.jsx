import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch } from "../../../utils/api";
import "@fortawesome/fontawesome-free/css/all.min.css"; // Đảm bảo import Font Awesome
import "./MyCourses.css"; // Import CSS mới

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
        navigate("/login"); // Chuyển hướng đến trang đăng nhập nếu không có token
        return;
      }

      try {
        const courses = await apiFetch("/student/course/bought", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        // Với mỗi khóa học, fetch thông tin giáo viên và gán vào
        const coursesWithTeacher = await Promise.all(
          courses.map(async (course) => {
            let teacherName = "Đang cập nhật";
            try {
              // Giả định API này trả về thông tin giáo viên cho một courseId cụ thể
              // Và có trường 'fullName'
              const teacherData = await apiFetch(
                `/student/course/teacher/${course.id}`
              );
              teacherName = teacherData.fullName;
            } catch (teacherError) {
              console.warn(
                `Không thể lấy thông tin giáo viên cho khóa học ID ${course.id}:`,
                teacherError
              );
            }
            return { ...course, teacherName };
          })
        );
        setMyCourses(coursesWithTeacher);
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
  }, [navigate]); // Thêm navigate vào dependency array

  if (loading) {
    return (
      <div className="my-courses-container loading-state">
        <div className="loading-spinner">
          <i className="fas fa-spinner fa-spin fa-3x"></i>
          <p>Đang tải danh sách khóa học của bạn...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="my-courses-container error-state">
        <h1 className="page-title">🎓 Khóa học của tôi</h1>
        <div className="error-message-box">
          <i className="fas fa-exclamation-triangle fa-2x"></i>
          <p>{error}</p>
          {error.includes("đăng nhập lại") && (
            <button className="btn-primary" onClick={() => navigate("/login")}>
              Đăng nhập ngay
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="my-courses-container">
      <h1 className="page-title">
        <i className="fas fa-graduation-cap"></i> Khóa học của tôi
      </h1>
      <p className="page-description">
        Đây là danh sách các khóa học bạn đã đăng ký và có thể bắt đầu học ngay!
      </p>

      {myCourses.length === 0 ? (
        <div className="no-courses-message">
          <i className="fas fa-book-open fa-5x"></i>
          <h2>Bạn chưa đăng ký khóa học nào cả.</h2>
          <p>
            Hãy khám phá những khóa học tuyệt vời của chúng tôi và bắt đầu hành
            trình tri thức!
          </p>
          <Link to="/" className="btn-primary browse-courses-btn">
            <i className="fas fa-search"></i> Khám phá khóa học
          </Link>
        </div>
      ) : (
        <div className="course-card-grid">
          {myCourses.map((course) => (
            <div className="course-card animated-card" key={course.id}>
              <div className="course-card-image-wrapper">
                {/* Giả định 'image' là tên file ảnh và được serve từ /uploads/ */}
                <img
                  src={
                    course.image
                      ? `http://localhost:8080/uploads/${course.image}`
                      : "https://via.placeholder.com/300x200?text=No+Image"
                  }
                  alt={course.name}
                  className="course-card-image"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src =
                      "https://via.placeholder.com/300x200?text=No+Image";
                  }}
                />
              </div>
              <div className="course-card-content">
                <span className="course-category">
                  <i className="fas fa-tag"></i> {course.category}
                </span>
                <h3 className="course-card-title">{course.name}</h3>
                <p className="course-card-teacher">
                  <i className="fas fa-chalkboard-teacher"></i> Giáo viên:{" "}
                  <strong>{course.teacherName || "Đang cập nhật"}</strong>
                </p>
                <p className="course-card-description">
                  {/* Cắt bớt mô tả nếu quá dài */}
                  {course.description.length > 120
                    ? course.description.substring(0, 120) + "..."
                    : course.description}
                </p>
                <div className="course-card-footer">
                  <span className="course-status">
                    <i className="fas fa-check-circle"></i> Đã thanh toán
                  </span>
                  <Link
                    to={`/student/course/${course.id}`}
                    className="btn-primary learn-now-btn"
                  >
                    <i className="fas fa-play-circle"></i> Học ngay
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
