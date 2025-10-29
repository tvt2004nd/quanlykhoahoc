import React, { useEffect, useState, useCallback } from "react";
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2";
import { Link } from "react-router-dom";
import "./CoursesAdmin.css";
// 🟢 NEW: Import các icon từ thư viện nếu bạn dùng, ví dụ: react-icons
import { FaSearch, FaFilter } from "react-icons/fa";

function CoursesAdmin() {
  const [courses, setCourses] = useState([]);
  const [teachersData, setTeachersData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 🟢 NEW: Thêm state cho tìm kiếm và lọc
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const getFullImageUrl = useCallback((imageFilename) => {
    if (!imageFilename) return null;
    return `http://localhost:8080/uploads/${imageFilename}`;
  }, []);

  const fetchAllCourses = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiFetch("/admin/courses");
      setCourses(data);

      const teachersMap = {};
      const fetchTeachersPromises = data.map(async (course) => {
        try {
          const teacherUser = await apiFetch(
            `/admin/course/teacher/${course.id}`
          );
          teachersMap[course.id] = teacherUser;
        } catch (teacherErr) {
          console.warn(
            `Could not fetch teacher for course ${course.id}:`,
            teacherErr
          );
          teachersMap[course.id] = null;
        }
      });
      await Promise.all(fetchTeachersPromises);
      setTeachersData(teachersMap);
    } catch (err) {
      console.error("Lỗi khi tải danh sách khóa học cho Admin:", err);
      setError(err.message || "Không thể tải danh sách khóa học.");
      Swal.fire({
        title: "Lỗi!",
        text: err.message || "Không thể tải danh sách khóa học.",
        icon: "error",
        confirmButtonColor: "#e63757",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllCourses();
  }, [fetchAllCourses]);

  const handleDeleteCourse = async (courseId, courseName) => {
    Swal.fire({
      title: "Bạn có chắc chắn muốn xóa?",
      text: `Bạn sắp xóa khóa học "${courseName}". Thao tác này không thể hoàn tác!`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Vâng, xóa nó!",
      cancelButtonText: "Hủy bỏ",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await apiFetch(`/admin/course/${courseId}`, { method: "DELETE" });
          Swal.fire({
            title: "Đã xóa!",
            text: `Khóa học "${courseName}" đã được xóa thành công.`,
            icon: "success",
            confirmButtonColor: "#5624d0",
            timer: 2000,
            timerProgressBar: true,
          });
          fetchAllCourses();
        } catch (err) {
          console.error("Lỗi khi xóa khóa học:", err);
          Swal.fire({
            title: "Lỗi!",
            text: err.message || "Không thể xóa khóa học. Vui lòng thử lại.",
            icon: "error",
            confirmButtonColor: "#e63757",
          });
        }
      }
    });
  };

  const handleConfirmCourse = async (courseId, courseName) => {
    Swal.fire({
      title: "Xác nhận Khóa học?",
      text: `Bạn có muốn kích hoạt khóa học "${courseName}" không?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#28a745",
      cancelButtonColor: "#d33",
      confirmButtonText: "Xác nhận!",
      cancelButtonText: "Hủy",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await apiFetch(`/admin/confirm/course/${courseId}`, {
            method: "POST",
          });
          Swal.fire({
            title: "Đã xác nhận!",
            text: `Khóa học "${courseName}" đã được kích hoạt.`,
            icon: "success",
            confirmButtonColor: "#5624d0",
            timer: 2000,
            timerProgressBar: true,
          });
          fetchAllCourses();
        } catch (err) {
          console.error("Lỗi khi xác nhận khóa học:", err);
          Swal.fire({
            title: "Lỗi!",
            text:
              err.message || "Không thể xác nhận khóa học. Vui lòng thử lại.",
            icon: "error",
            confirmButtonColor: "#e63757",
          });
        }
      }
    });
  };

  // 🟢 NEW: Lọc danh sách khóa học dựa trên tìm kiếm & thể loại
  const filteredCourses = courses.filter((course) => {
    const teacherUser = teachersData[course.id];
    const teacherName = teacherUser?.name?.toLowerCase() || "";
    const courseName = course.name?.toLowerCase() || "";
    // 🟢 NEW: Bao gồm category trong tìm kiếm chung nếu muốn
    const courseCategory = course.category?.toLowerCase() || "";
    const searchLower = searchTerm.toLowerCase();

    const matchesSearch =
      courseName.includes(searchLower) ||
      teacherName.includes(searchLower) ||
      courseCategory.includes(searchLower); // Tìm kiếm cả trong category

    const matchesCategory =
      selectedCategory === "All" || course.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // 🟢 NEW: Lấy danh sách thể loại duy nhất cho dropdown
  const uniqueCategories = ["All", ...new Set(courses.map((c) => c.category))];

  if (loading) {
    return (
      <div className="admin-courses-container loading-state">
        <div className="spinner"></div>
        <p>Đang tải danh sách khóa học...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-courses-container error-state">
        Lỗi: {error}. Vui lòng thử lại.
      </div>
    );
  }

  return (
    <div className="admin-courses-container">
      <h1>Quản lý Khóa học</h1>

      {/* 🟢 NEW: Thanh tìm kiếm và lọc với style chuyên nghiệp hơn */}
      <div className="filter-bar">
        <div className="search-input-container">
          <FaSearch className="search-input-icon" />
          <input
            type="text"
            placeholder="Tìm theo tên khóa học, giáo viên hoặc thể loại..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="category-filter"
        >
          {uniqueCategories.map((cat) => (
            <option key={cat} value={cat}>
              {cat === "All" ? "Tất cả thể loại" : cat}
            </option>
          ))}
        </select>
      </div>

      {filteredCourses.length === 0 ? (
        <p className="no-courses-message">Không có khóa học nào phù hợp.</p>
      ) : (
        <div className="table-responsive">
          <table className="courses-table">
            <thead>
              <tr>
                <th>TÊN KHÓA HỌC</th>
                <th>MÔ TẢ</th>
                <th>GIÁ</th>
                <th>LOẠI</th>
                <th>GIÁO VIÊN</th>
                <th>TRẠNG THÁI</th>
                <th>ẢNH</th>
                <th>HÀNH ĐỘNG</th>
              </tr>
            </thead>
            <tbody>
              {filteredCourses.map((course) => {
                const teacherUser = teachersData[course.id];
                const teacherName = teacherUser ? teacherUser.name : "N/A";
                // 🟢 NEW: Hiển thị email giáo viên rõ ràng hơn
                const teacherEmail = teacherUser ? teacherUser.email : "";

                return (
                  <tr key={course.id}>
                    <td>{course.name}</td>
                    <td>
                      {course.description.length > 50
                        ? course.description.substring(0, 50) + "..."
                        : course.description}
                    </td>
                    <td>{course.price?.toLocaleString("vi-VN")} VNĐ</td>
                    <td>{course.category}</td>
                    <td>
                      {teacherName}
                      {teacherEmail && (
                        <div className="teacher-email-display">
                          ({teacherEmail})
                        </div>
                      )}
                    </td>
                    <td>
                      <span
                        className={`status-badge status-${course.status?.toLowerCase()}`}
                      >
                        {course.status}
                      </span>
                    </td>
                    <td>
                      {course.image ? (
                        <img
                          src={getFullImageUrl(course.image)}
                          alt={course.name}
                          className="course-table-image"
                        />
                      ) : (
                        <div className="no-image-placeholder">Không có ảnh</div>
                      )}
                    </td>
                    <td className="actions-cell">
                      <Link
                        to={`/admin/course/${course.id}/lessons`}
                        className="btn-action btn-view-details"
                      >
                        Xem
                      </Link>
                      {course.status === "Waiting" && (
                        <button
                          className="btn-action btn-confirm-course"
                          onClick={() =>
                            handleConfirmCourse(course.id, course.name)
                          }
                        >
                          Xác nhận
                        </button>
                      )}
                      <button
                        className="btn-action btn-delete-course"
                        onClick={() =>
                          handleDeleteCourse(course.id, course.name)
                        }
                      >
                        Xóa
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default CoursesAdmin;
