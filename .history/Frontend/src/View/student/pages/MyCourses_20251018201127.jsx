import React, { useEffect, useState, useCallback, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch } from "../../../utils/api";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./MyCourses.css"; // Import CSS mới

export default function MyCourses() {
  const navigate = useNavigate();
  const [allMyCourses, setAllMyCourses] = useState([]); // Lưu trữ tất cả khóa học đã mua
  const [filteredMyCourses, setFilteredMyCourses] = useState([]); // Khóa học sau khi lọc
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // States cho tìm kiếm và lọc
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  // Options cho Category, đồng bộ với HomePage nếu cần
  const COURSE_TYPES_OPTIONS = useMemo(
    () => [
      { value: "Công Nghệ Thông Tin", label: "Công Nghệ Thông Tin" },
      { value: "Toán Đại Cương", label: "Toán Đại Cương" },
      { value: "Tiếng Anh", label: "Tiếng Anh" },
      { value: "Khoa học", label: "Khoa học" },
      { value: "Nghệ thuật", label: "Nghệ thuật" },
      { value: "Triết Học", label: "Triết Học" },
      { value: "Kiến Trúc", label: "Kiến Trúc" },
      { value: "Khác", label: "Khác" },
    ],
    []
  );

  // --- Helper function để định dạng tiền tệ ---
  const formatVND = useCallback((price) => {
    if (price == null) return "N/A";
    const numPrice = parseFloat(price);
    if (isNaN(numPrice)) return "N/A";
    return numPrice.toLocaleString("vi-VN", {
      style: "currency",
      currency: "VND",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  }, []);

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

        const coursesWithTeacher = await Promise.all(
          courses.map(async (course) => {
            let teacherName = "Đang cập nhật";
            try {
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
        setAllMyCourses(coursesWithTeacher); // Lưu tất cả khóa học
        setFilteredMyCourses(coursesWithTeacher); // Ban đầu, hiển thị tất cả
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

  // Effect để áp dụng tìm kiếm và lọc khi có thay đổi
  useEffect(() => {
    let tempCourses = [...allMyCourses];

    // Lọc theo tìm kiếm
    if (searchTerm) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      tempCourses = tempCourses.filter(
        (course) =>
          course.name.toLowerCase().includes(lowerCaseSearchTerm) ||
          (course.teacherName &&
            course.teacherName.toLowerCase().includes(lowerCaseSearchTerm))
      );
    }

    // Lọc theo thể loại
    if (selectedCategory !== "all") {
      tempCourses = tempCourses.filter(
        (course) => course.category === selectedCategory
      );
    }

    setFilteredMyCourses(tempCourses);
  }, [searchTerm, selectedCategory, allMyCourses]);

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

      {/* Search and Filter Section */}
      <div className="my-courses-filters">
        <div className="search-bar animated-input">
          <input
            type="text"
            placeholder="Tìm kiếm khóa học hoặc giáo viên..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Tìm kiếm khóa học hoặc giáo viên"
          />
          <i className="fas fa-search search-icon"></i>
        </div>

        <div className="filter-group">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Chọn thể loại khóa học"
          >
            <option value="all">Tất cả thể loại</option>
            {COURSE_TYPES_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <button
          className="reset-filters-btn"
          onClick={() => {
            setSearchTerm("");
            setSelectedCategory("all");
          }}
          aria-label="Đặt lại tất cả bộ lọc"
        >
          <i className="fas fa-redo"></i> Đặt lại
        </button>
      </div>

      {filteredMyCourses.length === 0 ? (
        <div className="no-courses-message">
          <i className="fas fa-book-open fa-5x"></i>
          <h2>Bạn chưa đăng ký khóa học nào cả hoặc không tìm thấy.</h2>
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
          {filteredMyCourses.map((course) => (
            <div className="course-card animated-card" key={course.id}>
              {/* Thêm header để đồng bộ và có thể thêm trạng thái nếu muốn */}
              <div className="course-card-header-mycourses">
                <div className="course-status-badge completed">
                  <i className="fas fa-check-circle"></i> Đã thanh toán
                </div>
              </div>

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
                <span className="course-category">
                  <i className="fas fa-tag"></i> {course.category}
                </span>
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
                  {/* <span className="course-status"> // Đã chuyển lên header
                    <i className="fas fa-check-circle"></i> Đã thanh toán
                  </span> */}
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
