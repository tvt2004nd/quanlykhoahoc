import React, { useEffect, useState, useCallback, useMemo } from "react";
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2";
import { Link } from "react-router-dom";
import "./CoursesAdmin.css";

function CoursesAdmin() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState(""); // State for search term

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

  // Filter courses based on search term
  const filteredCourses = useMemo(() => {
    if (!searchTerm) {
      return courses;
    }
    const lowerCaseSearchTerm = searchTerm.toLowerCase();
    return courses.filter(
      (course) =>
        course.name.toLowerCase().includes(lowerCaseSearchTerm) ||
        course.description.toLowerCase().includes(lowerCaseSearchTerm) ||
        course.category.toLowerCase().includes(lowerCaseSearchTerm) ||
        (course.teacher?.user?.fullName &&
          course.teacher.user.fullName
            .toLowerCase()
            .includes(lowerCaseSearchTerm)) ||
        (course.teacher?.user?.email &&
          course.teacher.user.email.toLowerCase().includes(lowerCaseSearchTerm))
    );
  }, [courses, searchTerm]);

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
      <div className="actions-header">
        <div className="search-bar-container">
          <input
            type="text"
            placeholder="Tìm kiếm khóa học..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="course-search-input"
          />
          <span className="search-icon">🔍</span>
        </div>
      </div>

      {filteredCourses.length === 0 ? (
        <p className="no-courses-message">
          {searchTerm
            ? `Không tìm thấy khóa học nào khớp với "${searchTerm}".`
            : "Hiện chưa có khóa học nào trong hệ thống."}
        </p>
      ) : (
        <div className="table-responsive">
          <table className="courses-table">
            <thead>
              <tr>
                <th>TÊN KHÓA HỌC</th>
                <th>MÔ TẢ</th>
                <th>GIÁ</th>
                <th>DANH MỤC</th>
                <th>GIÁO VIÊN</th>
                <th>EMAIL GIÁO VIÊN</th> {/* New column for teacher email */}
                <th>TRẠNG THÁI</th>
                <th>ẢNH</th>
                <th>HÀNH ĐỘNG</th>
              </tr>
            </thead>
            <tbody>
              {filteredCourses.map((course) => (
                <tr key={course.id}>
                  <td>{course.name}</td>
                  <td>
                    {course.description.length > 50
                      ? course.description.substring(0, 50) + "..."
                      : course.description}
                  </td>
                  <td>{course.price?.toLocaleString("vi-VN")} VNĐ</td>
                  <td>{course.category}</td>
                  <td>{course.teacher?.user?.fullName || "N/A"}</td>
                  <td>{course.teacher?.user?.email || "N/A"}</td>{" "}
                  {/* Display teacher email */}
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
                      onClick={() => handleDeleteCourse(course.id, course.name)}
                      title="Xóa khóa học này"
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default CoursesAdmin;
