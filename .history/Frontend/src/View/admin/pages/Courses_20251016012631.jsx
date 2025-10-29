import React, { useEffect, useState, useCallback } from "react";
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2";
import { Link } from "react-router-dom";
import "./CoursesAdmin.css";
import { FaSearch } from "react-icons/fa"; // Giữ FaSearch

// 🟢 NEW: Import icon cho nút đóng modal
import { FaTimes } from "react-icons/fa";

function CoursesAdmin() {
  const [courses, setCourses] = useState([]);
  const [teachersData, setTeachersData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // 🟢 NEW: State để quản lý modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCourseDetail, setSelectedCourseDetail] = useState(null);
  const [selectedCourseTeacher, setSelectedCourseTeacher] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState(null);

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

  // 🟢 NEW: Hàm mở modal và tải chi tiết khóa học
  const handleViewCourseDetails = async (courseId) => {
    setIsModalOpen(true);
    setModalLoading(true);
    setModalError(null);
    setSelectedCourseDetail(null);
    setSelectedCourseTeacher(null);

    try {
      const courseData = await apiFetch(`/admin/courses/${courseId}`); // Giả định API chi tiết
      setSelectedCourseDetail(courseData);

      try {
        const teacherUser = await apiFetch(
          `/admin/course/teacher/${courseData.id}`
        );
        setSelectedCourseTeacher(teacherUser);
      } catch (teacherErr) {
        console.warn(
          `Could not fetch teacher for course ${courseData.id}:`,
          teacherErr
        );
        setSelectedCourseTeacher(null);
      }
    } catch (err) {
      console.error("Lỗi khi tải chi tiết khóa học cho modal:", err);
      setModalError(err.message || "Không thể tải chi tiết khóa học.");
    } finally {
      setModalLoading(false);
    }
  };

  // 🟢 NEW: Hàm đóng modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedCourseDetail(null);
    setSelectedCourseTeacher(null);
    setModalError(null);
  };

  const filteredCourses = courses.filter((course) => {
    const teacherUser = teachersData[course.id];
    const teacherName = teacherUser?.name?.toLowerCase() || "";
    const courseName = course.name?.toLowerCase() || "";
    const courseCategory = course.category?.toLowerCase() || "";
    const searchLower = searchTerm.toLowerCase();

    const matchesSearch =
      courseName.includes(searchLower) ||
      teacherName.includes(searchLower) ||
      courseCategory.includes(searchLower);

    const matchesCategory =
      selectedCategory === "All" || course.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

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
                const teacherEmail = teacherUser ? teacherUser.email : "";

                return (
                  <tr key={course.id}>
                    <td>{course.name}</td>
                    <td>
                      {/* Hiển thị mô tả rút gọn */}
                      {course.description.length > 80 // Thay đổi độ dài tùy ý
                        ? course.description.substring(0, 80) + "..."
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
                      {/* Nút xem chi tiết sẽ mở modal */}
                      <button
                        className="btn-action btn-view-details"
                        onClick={() => handleViewCourseDetails(course.id)}
                      >
                        Xem chi tiết
                      </button>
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

      {/* 🟢 NEW: Modal hiển thị chi tiết khóa học */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content-admin-course-detail">
            <button className="modal-close-button" onClick={handleCloseModal}>
              <FaTimes />
            </button>
            {modalLoading ? (
              <div className="loading-state">
                <div className="spinner"></div>
                <p>Đang tải chi tiết khóa học...</p>
              </div>
            ) : modalError ? (
              <div className="error-state">
                Lỗi: {modalError}. Vui lòng thử lại.
              </div>
            ) : selectedCourseDetail ? (
              <>
                <h2>Chi tiết Khóa học: {selectedCourseDetail.name}</h2>
                <div className="course-detail-modal-body">
                  <div className="course-image-modal-wrapper">
                    {selectedCourseDetail.image ? (
                      <img
                        src={getFullImageUrl(selectedCourseDetail.image)}
                        alt={selectedCourseDetail.name}
                        className="course-detail-modal-image"
                      />
                    ) : (
                      <div className="no-image-placeholder-modal">
                        Không có ảnh
                      </div>
                    )}
                  </div>
                  <div className="course-info-modal">
                    <p>
                      <strong>ID:</strong> {selectedCourseDetail.id}
                    </p>
                    <p>
                      <strong>Mô tả:</strong> {selectedCourseDetail.description}
                    </p>
                    <p>
                      <strong>Giá:</strong>{" "}
                      {selectedCourseDetail.price?.toLocaleString("vi-VN")} VNĐ
                    </p>
                    <p>
                      <strong>Loại:</strong> {selectedCourseDetail.category}
                    </p>
                    <p>
                      <strong>Giáo viên:</strong>{" "}
                      {selectedCourseTeacher
                        ? selectedCourseTeacher.name
                        : "N/A"}{" "}
                      {selectedCourseTeacher &&
                        selectedCourseTeacher.email &&
                        `(${selectedCourseTeacher.email})`}
                    </p>
                    <p>
                      <strong>Trạng thái:</strong>{" "}
                      <span
                        className={`status-badge status-${selectedCourseDetail.status?.toLowerCase()}`}
                      >
                        {selectedCourseDetail.status}
                      </span>
                    </p>
                    {selectedCourseDetail.promotion && (
                      <div className="promotion-info-modal">
                        <h3>Thông tin khuyến mãi:</h3>
                        <p>
                          <strong>Tên khuyến mãi:</strong>{" "}
                          {selectedCourseDetail.promotion.name}
                        </p>
                        <p>
                          <strong>Giá trị giảm giá:</strong>{" "}
                          {selectedCourseDetail.promotion.discount_value}%
                        </p>
                        <p>
                          <strong>Ngày bắt đầu:</strong>{" "}
                          {new Date(
                            selectedCourseDetail.promotion.start_date
                          ).toLocaleDateString()}
                        </p>
                        <p>
                          <strong>Ngày kết thúc:</strong>{" "}
                          {new Date(
                            selectedCourseDetail.promotion.end_date
                          ).toLocaleDateString()}
                        </p>
                      </div>
                    )}

                    {selectedCourseDetail.comments &&
                      selectedCourseDetail.comments.length > 0 && (
                        <div className="course-comments-modal">
                          <h3>Bình luận:</h3>
                          <ul>
                            {selectedCourseDetail.comments.map(
                              (comment, index) => (
                                <li key={index}>"{comment.content}"</li>
                              )
                            )}
                          </ul>
                        </div>
                      )}

                    {selectedCourseDetail.lessons &&
                      selectedCourseDetail.lessons.length > 0 && (
                        <div className="course-lessons-modal">
                          <h3>Bài học:</h3>
                          <ul>
                            {selectedCourseDetail.lessons.map((lesson) => (
                              <li key={lesson.id}>{lesson.name}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                  </div>
                </div>
              </>
            ) : (
              <p>Không có dữ liệu khóa học để hiển thị.</p>
            )}
            <div className="modal-footer">
              {/* Bạn có thể thêm các nút hành động khác ở đây, ví dụ: Edit */}
              <Link
                to={`/admin/course/${selectedCourseDetail?.id}/edit`}
                className="btn-action btn-edit-course-modal"
                onClick={handleCloseModal} // Đóng modal khi chuyển hướng
                style={{ marginRight: "10px" }}
              >
                Chỉnh sửa khóa học
              </Link>
              <button
                className="btn-action btn-secondary"
                onClick={handleCloseModal}
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CoursesAdmin;
