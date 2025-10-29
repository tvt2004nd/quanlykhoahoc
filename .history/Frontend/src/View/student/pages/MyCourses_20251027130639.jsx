import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch } from "../../../utils/api";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./MyCoursesSV.css";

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
        // navigate("/login"); // Có thể bỏ navigate ở đây nếu muốn hiển thị màn hình lỗi/cảnh báo thay vì redirect ngay lập tức
        return;
      }

      try {
        const courses = await apiFetch("/student/course/bought", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const coursesWithTeacher = await Promise.all(
          courses.map(async (course) => {
            let teacherName = "Đang cập nhật";
            try {
              // Endpoint giả định để lấy thông tin giáo viên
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
          // navigate("/login"); // Vẫn giữ navigate ở đây là hợp lý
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
    // Đã thay đổi root element thành student-mycourses-wrapper
    return (
      <div className="student-mycourses-wrapper student-mycourses-loading-state">
        <div className="student-mycourses-loading-spinner">
          <i className="fas fa-spinner fa-spin fa-3x"></i>
          <p>Đang tải danh sách khóa học của bạn...</p>
        </div>
      </div>
    );
  }

  if (error) {
    // Đã thay đổi root element thành student-mycourses-wrapper và bọc nội dung trong container
    return (
      <div className="student-mycourses-wrapper student-mycourses-error-state">
        <div className="student-mycourses-container">
          <h1 className="student-mycourses-page-title">🎓 Khóa học của tôi</h1>
          <div className="student-mycourses-error-message-box">
            <i className="fas fa-exclamation-triangle fa-2x"></i>
            <p>{error}</p>
            {error.includes("đăng nhập lại") && (
              <button
                className="student-mycourses-btn-primary"
                onClick={() => navigate("/login")}
              >
                Đăng nhập ngay
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="student-mycourses-wrapper">
      <header className="student-mycourses-hero">
        <div className="student-mycourses-hero-content">
          <h1 className="student-mycourses-hero-title">
            Hành trình tri thức của bạn
          </h1>
          <p className="student-mycourses-hero-subtitle">
            Tiếp tục học hỏi và phát triển bản thân với các khóa học đã đăng ký.
          </p>
        </div>
      </header>
      <div className="student-mycourses-container">
        <h1 className="student-mycourses-page-title">
          <i className="fas fa-graduation-cap"></i> Khóa học của tôi
        </h1>
        {myCourses.length === 0 ? (
          <div className="student-mycourses-no-courses-message">
            <i className="fas fa-book-open fa-5x"></i>
            <h2>Bạn chưa đăng ký khóa học nào cả.</h2>
            <p>
              Hãy khám phá những khóa học tuyệt vời của chúng tôi và bắt đầu
              hành trình tri thức!
            </p>
            <Link to="/" className="student-mycourses-browse-courses-btn">
              <i className="fas fa-search"></i> Khám phá khóa học
            </Link>
          </div>
        ) : (
          <div className="student-mycourses-course-card-grid">
            {myCourses.map((course) => (
              <div
                className="student-mycourses-course-card student-mycourses-animated-card"
                key={course.id}
              >
                <div className="student-mycourses-course-card-image-wrapper">
                  <img
                    src={
                      course.image
                        ? `http://localhost:8080/uploads/${course.image}`
                        : "https://via.placeholder.com/300x180?text=No+Image"
                    }
                    alt={course.name}
                    className="student-mycourses-course-card-image"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src =
                        "https://via.placeholder.com/300x180?text=No+Image";
                    }}
                  />
                </div>
                <div className="student-mycourses-course-card-content">
                  <h3 className="student-mycourses-course-card-title">
                    {course.name}
                  </h3>
                  <p className="student-mycourses-course-card-teacher">
                    <i className="fas fa-chalkboard-teacher"></i> Giáo viên:{" "}
                    <strong>{course.teacherName || "Đang cập nhật"}</strong>
                  </p>
                  <p className="student-mycourses-course-card-description">
                    {course.description.length > 120
                      ? course.description.substring(0, 120) + "..."
                      : course.description}
                  </p>
                  <div className="student-mycourses-course-card-footer">
                    <span className="student-mycourses-course-status">
                      <i className="fas fa-check-circle"></i> Đã thanh toán
                    </span>
                    <Link
                      to={`/student/course/${course.id}`}
                      className="student-mycourses-learn-now-btn"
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
    </div>
  );
}
