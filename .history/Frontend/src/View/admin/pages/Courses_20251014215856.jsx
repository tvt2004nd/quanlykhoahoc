import React, { useEffect, useState, useCallback } from "react";
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2";
import { Link } from "react-router-dom";
import "./CoursesAdmin.css";

function CoursesAdmin() {
  const [courses, setCourses] = useState([]);
  const [teachersData, setTeachersData] = useState({}); // To store teacher info for each courseId
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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

      // --- NEW LOGIC TO FETCH TEACHER FOR EACH COURSE ---
      const teachersMap = {};
      const fetchTeachersPromises = data.map(async (course) => {
        try {
          // This uses the new /admin/course/teacher/{courseId} endpoint
          const teacherUser = await apiFetch(
            `/admin/course/teacher/${course.id}`
          );
          teachersMap[course.id] = teacherUser;
        } catch (teacherErr) {
          console.warn(
            `Could not fetch teacher for course ${course.id}:`,
            teacherErr
          );
          teachersMap[course.id] = null; // Mark as not found
        }
      });
      await Promise.all(fetchTeachersPromises);
      setTeachersData(teachersMap);
      // --- END NEW LOGIC ---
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
      <div className="actions-header"></div>

      {courses.length === 0 ? (
        <p className="no-courses-message">
          Hiện chưa có khóa học nào trong hệ thống.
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
                <th>GIÁO VIÊN</th> {/* Updated column name */}
                <th>TRẠNG THÁI</th>
                <th>ẢNH</th>
                <th>HÀNH ĐỘNG</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => {
                const teacherUser = teachersData[course.id]; // Get teacher info from state
                const teacherName = teacherUser ? teacherUser.fullName : "N/A";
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
                      {/* Display teacher name and email */}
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
