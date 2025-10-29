import React, { useEffect, useState, useCallback } from "react";
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2";
import { Link } from "react-router-dom";
import "./CoursesAdmin.css";

function CoursesAdmin() {
  const [courses, setCourses] = useState([]);
  const [teachersData, setTeachersData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // --- NEW STATE FOR SEARCH AND FILTER ---
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [availableCategories, setAvailableCategories] = useState([]); // To store unique categories
  // --- END NEW STATE ---

  const getFullImageUrl = useCallback((imageFilename) => {
    if (!imageFilename) return null;
    return `http://localhost:8080/uploads/${imageFilename}`;
  }, []);

  const fetchAllCourses = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // --- NEW: Construct query parameters for search and filter ---
      const queryParams = new URLSearchParams();
      if (searchTerm) {
        queryParams.append("search", searchTerm);
      }
      if (selectedCategory) {
        queryParams.append("category", selectedCategory);
      }

      // If your backend API supports searching by teacher name, you might need another param
      // For now, let's assume 'search' can cover both course name and teacher name if backend is configured.
      // If not, you'll need a separate API endpoint or more complex client-side filtering.

      const url = `/admin/courses?${queryParams.toString()}`;
      const data = await apiFetch(url);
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

      // --- NEW: Extract unique categories for the filter dropdown ---
      const uniqueCategories = [
        ...new Set(data.map((course) => course.category)),
      ].filter(Boolean); // Filter out any null/undefined categories
      setAvailableCategories(uniqueCategories);
      // --- END NEW ---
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
  }, [searchTerm, selectedCategory]); // --- NEW: Add search/filter states to dependencies ---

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
          await apiFetch(`/admin/course/${courseId}`, {
            method: "DELETE",
          });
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

      {/* --- NEW: Search and Filter Section --- */}
      <div className="filter-controls">
        <input
          type="text"
          placeholder="Tìm kiếm theo tên khóa học/giáo viên..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="category-select"
        >
          <option value="">Tất cả thể loại</option>
          {availableCategories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
        <button
          className="btn-action btn-apply-filter"
          onClick={fetchAllCourses}
        >
          Áp dụng
        </button>
        <button
          className="btn-action btn-clear-filter"
          onClick={() => {
            setSearchTerm("");
            setSelectedCategory("");
            // fetchAllCourses will be called due to dependency array
          }}
        >
          Xóa bộ lọc
        </button>
      </div>
      {/* --- END NEW --- */}

      <div className="actions-header"></div>

      {courses.length === 0 ? (
        <p className="no-courses-message">
          Hiện chưa có khóa học nào trong hệ thống
          {searchTerm || selectedCategory
            ? " với tiêu chí tìm kiếm/lọc này."
            : "."}
        </p>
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
              {courses.map((course) => {
                const teacherUser = teachersData[course.id];
                const teacherName = teacherUser ? teacherUser.name : "N/A";
                const teacherEmail = teacherUser ? teacherUser.email : "N/A";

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
                      {teacherUser && teacherEmail !== "N/A" && (
                        <span className="teacher-email"> ({teacherEmail})</span>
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
                        title="Xem chi tiết khóa học"
                      >
                        Xem
                      </Link>
                      {course.status === "Waiting" && (
                        <button
                          className="btn-action btn-confirm-course"
                          onClick={() =>
                            handleConfirmCourse(course.id, course.name)
                          }
                          title="Xác nhận khóa học này"
                        >
                          Xác nhận
                        </button>
                      )}
                      <button
                        className="btn-action btn-delete-course"
                        onClick={() =>
                          handleDeleteCourse(course.id, course.name)
                        }
                        title="Xóa khóa học này"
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
