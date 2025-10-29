import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch } from "../../../utils/api"; // Giả định đường dẫn và tiện ích apiFetch
import "@fortawesome/fontawesome-free/css/all.min.css"; // Đảm bảo import Font Awesome
import "./MyCourses.css"; // Import CSS mới

export default function MyCourses() {
  const navigate = useNavigate();
  const [myCourses, setMyCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterProgress, setFilterProgress] = useState("all");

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

        const coursesWithDetails = await Promise.all(
          courses.map(async (course) => {
            let teacherName = "Đang cập nhật";
            let categoryName = "Chung"; // Mặc định hoặc có thể fetch từ API khác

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

            // --- Logic giả định trạng thái hoàn thành và danh mục ---
            // Trong thực tế, bạn sẽ lấy các giá trị này từ API của khóa học hoặc một API khác
            const progressStatusOptions = [
              "completed",
              "in-progress",
              "not-started",
            ];
            const randomProgress =
              progressStatusOptions[
                Math.floor(Math.random() * progressStatusOptions.length)
              ];

            const categoryOptions = [
              "Phát triển Web",
              "Thiết kế Đồ họa",
              "Marketing",
              "Khoa học Dữ liệu",
              "Kinh doanh",
              "Nghệ thuật",
              "Ngôn ngữ",
            ];
            const randomCategory =
              categoryOptions[
                Math.floor(Math.random() * categoryOptions.length)
              ];

            return {
              ...course,
              teacherName,
              categoryName: randomCategory, // Sử dụng danh mục giả định
              progressStatus: randomProgress, // Sử dụng trạng thái giả định
            };
          })
        );
        setMyCourses(coursesWithDetails);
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

  // Logic lọc và tìm kiếm
  const filteredCourses = myCourses.filter((course) => {
    const matchesSearch = course.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesCategory =
      filterCategory === "all" || course.categoryName === filterCategory;
    const matchesProgress =
      filterProgress === "all" || course.progressStatus === filterProgress;

    return matchesSearch && matchesCategory && matchesProgress;
  });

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
              <i className="fas fa-sign-in-alt"></i> Đăng nhập ngay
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
        Tiếp tục hành trình học tập của bạn với những khóa học đã đăng ký.
      </p>

      {/* Search and Filter Bar */}
      <div className="my-courses-header-actions">
        <div className="search-bar">
          <i className="fas fa-search"></i>
          <input
            type="text"
            placeholder="Tìm kiếm khóa học của bạn..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-options">
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            title="Lọc theo danh mục"
          >
            <option value="all">Tất cả danh mục</option>
            {/* Các danh mục giả định, trong thực tế sẽ fetch từ API */}
            <option value="Phát triển Web">Phát triển Web</option>
            <option value="Thiết kế Đồ họa">Thiết kế Đồ họa</option>
            <option value="Marketing">Marketing</option>
            <option value="Khoa học Dữ liệu">Khoa học Dữ liệu</option>
            <option value="Kinh doanh">Kinh doanh</option>
            <option value="Nghệ thuật">Nghệ thuật</option>
            <option value="Ngôn ngữ">Ngôn ngữ</option>
          </select>

          <select
            value={filterProgress}
            onChange={(e) => setFilterProgress(e.target.value)}
            title="Lọc theo tiến độ"
          >
            <option value="all">Tất cả tiến độ</option>
            <option value="completed">Đã hoàn thành</option>
            <option value="in-progress">Đang học</option>
            <option value="not-started">Chưa bắt đầu</option>
          </select>
        </div>
      </div>

      {filteredCourses.length === 0 && searchTerm === "" && (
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
      )}

      {filteredCourses.length === 0 && searchTerm !== "" && (
        <div className="no-courses-message">
          <i
            className="fas fa-exclamation-circle fa-5x"
            style={{ color: "var(--warning-color)" }}
          ></i>
          <h2>Không tìm thấy khóa học nào phù hợp.</h2>
          <p>
            Không có khóa học nào khớp với từ khóa "{searchTerm}" và các tiêu
            chí lọc của bạn. Hãy thử tìm kiếm với các từ khóa khác hoặc điều
            chỉnh bộ lọc.
          </p>
          <button
            className="btn-primary browse-courses-btn"
            onClick={() => setSearchTerm("")}
          >
            <i className="fas fa-redo"></i> Xóa tìm kiếm
          </button>
        </div>
      )}

      {filteredCourses.length > 0 && (
        <div className="course-card-grid">
          {filteredCourses.map((course) => (
            <div className="course-card animated-card" key={course.id}>
              <div className="course-card-image-wrapper">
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
                <div className="course-category">
                  <i className="fas fa-tag"></i> {course.categoryName}
                </div>
                <h3 className="course-card-title">{course.name}</h3>
                <p className="course-card-teacher">
                  <i className="fas fa-chalkboard-teacher"></i> Giáo viên:{" "}
                  <strong>{course.teacherName || "Đang cập nhật"}</strong>
                </p>
                <p className="course-card-description">
                  {course.description.length > 120
                    ? course.description.substring(0, 120) + "..."
                    : course.description}
                </p>
                <div className="course-card-footer">
                  <span
                    className={`course-status-badge ${course.progressStatus}`}
                  >
                    {course.progressStatus === "completed" && (
                      <>
                        <i className="fas fa-check-circle"></i> Hoàn thành
                      </>
                    )}
                    {course.progressStatus === "in-progress" && (
                      <>
                        <i className="fas fa-spinner fa-spin"></i> Đang học
                      </>
                    )}
                    {course.progressStatus === "not-started" && (
                      <>
                        <i className="fas fa-hourglass-start"></i> Chưa bắt đầu
                      </>
                    )}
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
