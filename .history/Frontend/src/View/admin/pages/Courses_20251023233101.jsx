import React, { useEffect, useState, useCallback, useMemo } from "react";
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2";
import { Link } from "react-router-dom";
import "./CoursesAdmin.css";
import { FaSearch } from "react-icons/fa";
import Modal from "react-modal";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io"; // Import icons

Modal.setAppElement("#root");

function CoursesAdmin() {
  const [courses, setCourses] = useState([]);
  const [teachersData, setTeachersData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All"); // <-- THÊM: State cho lọc trạng thái

  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedCourseDetail, setSelectedCourseDetail] = useState(null);

  // State for pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10); // Number of items to display per page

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

  const openDetailModal = (course) => {
    setSelectedCourseDetail(course);
    setIsDetailModalOpen(true);
  };

  const closeDetailModal = () => {
    setIsDetailModalOpen(false);
    setSelectedCourseDetail(null);
  };

  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const teacherUser = teachersData[course.id];
      const teacherName = teacherUser?.name?.toLowerCase() || "";
      const courseName = course.name?.toLowerCase() || "";
      const courseCategory = course.category?.toLowerCase() || "";
      const courseStatus = course.status?.toLowerCase() || ""; // Get course status
      const searchLower = searchTerm.toLowerCase();

      const matchesSearch =
        courseName.includes(searchLower) ||
        teacherName.includes(searchLower) ||
        courseCategory.includes(searchLower);

      const matchesCategory =
        selectedCategory === "All" || course.category === selectedCategory;

      // <-- THÊM: Logic lọc theo trạng thái
      const matchesStatus =
        selectedStatus === "All" ||
        courseStatus === selectedStatus.toLowerCase();

      return matchesSearch && matchesCategory && matchesStatus; // Combine all filters
    });
  }, [courses, teachersData, searchTerm, selectedCategory, selectedStatus]); // <-- THÊM: selectedStatus vào dependency array

  const uniqueCategories = useMemo(() => {
    return ["All", ...new Set(courses.map((c) => c.category))];
  }, [courses]);

  // <-- THÊM: Lấy danh sách trạng thái duy nhất
  const uniqueStatuses = useMemo(() => {
    // Collect all unique statuses from courses, then add "All"
    const statuses = ["All", ...new Set(courses.map((c) => c.status))];
    // Filter out any potential undefined/null status if present in data
    return statuses.filter(Boolean);
  }, [courses]);

  // Pagination Logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredCourses.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredCourses.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategory, selectedStatus]); // <-- THÊM: selectedStatus vào dependency array

  if (loading) {
    return (
      <div className="admin-admin-courses-container admin-loading-state">
        <div className="admin-spinner"></div>
        <p>Đang tải danh sách khóa học...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-admin-courses-container admin-error-state">
        Lỗi: {error}. Vui lòng thử lại.
      </div>
    );
  }

  return (
    <div className="admin-admin-courses-container">
      <h1>Quản lý Khóa học</h1>
      <div className="admin-filter-bar">
        <div className="admin-search-input-container">
          <FaSearch className="admin-search-input-icon" />
          <input
            type="text"
            placeholder="Tìm theo tên khóa học, giáo viên hoặc thể loại..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="admin-search-input"
          />
        </div>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="admin-category-filter"
        >
          {uniqueCategories.map((cat) => (
            <option key={cat} value={cat}>
              {cat === "All" ? "Tất cả thể loại" : cat}
            </option>
          ))}
        </select>
        {/* <-- THÊM: Dropdown lọc theo trạng thái */}
        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="admin-status-filter"
        >
          {uniqueStatuses.map((status) => (
            <option key={status} value={status}>
              {status === "All" ? "Tất cả trạng thái" : status}
            </option>
          ))}
        </select>
      </div>
      {filteredCourses.length === 0 ? (
        <p className="admin-no-courses-message">
          Không có khóa học nào phù hợp.
        </p>
      ) : (
        <>
          <div className="admin-table-responsive">
            <table className="admin-courses-table">
              <thead>
                <tr>
                  <th>TÊN KHÓA HỌC</th>
                  <th>LOẠI</th>
                  <th>GIÁO VIÊN</th>
                  <th>TRẠNG THÁI</th>
                  <th>HÀNH ĐỘNG</th>
                </tr>
              </thead>
              <tbody>
                {currentItems.map((course) => {
                  const teacherUser = teachersData[course.id];
                  const teacherName = teacherUser ? teacherUser.name : "N/A";
                  const teacherEmail = teacherUser ? teacherUser.email : "";

                  return (
                    <tr key={course.id}>
                      <td>{course.name}</td>
                      <td>{course.category}</td>
                      <td>
                        {teacherName}
                        {teacherEmail && (
                          <div className="admin-teacher-email-display">
                            ({teacherEmail})
                          </div>
                        )}
                      </td>
                      <td>
                        <span
                          className={`admin-status-badge admin-status-${course.status?.toLowerCase()}`}
                        >
                          {course.status}
                        </span>
                      </td>
                      <td className="admin-actions-cell">
                        <Link
                          to={`/admin/course/${course.id}/lessons`}
                          className="admin-btn-action admin-btn-view-details"
                        >
                          Xem bài học
                        </Link>
                        {course.status === "Waiting" && (
                          <button
                            className="admin-btn-action admin-btn-confirm-course"
                            onClick={() =>
                              handleConfirmCourse(course.id, course.name)
                            }
                          >
                            Xác nhận
                          </button>
                        )}
                        <button
                          className="admin-btn-action admin-btn-detail-course"
                          onClick={() => openDetailModal(course)}
                        >
                          Chi tiết
                        </button>
                        <button
                          className="admin-btn-action admin-btn-delete-course"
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
          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="admin-pagination">
              <button
                onClick={() => paginate(currentPage - 1)}
                disabled={currentPage === 1}
                className="admin-pagination-button"
              >
                <IoIosArrowBack />
              </button>
              {[...Array(totalPages)].map((_, index) => (
                <button
                  key={index + 1}
                  onClick={() => paginate(index + 1)}
                  className={`admin-pagination-button ${
                    currentPage === index + 1 ? "admin-active" : ""
                  }`}
                >
                  {index + 1}
                </button>
              ))}
              <button
                onClick={() => paginate(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="admin-pagination-button"
              >
                <IoIosArrowForward />
              </button>
            </div>
          )}
        </>
      )}
      <Modal
        isOpen={isDetailModalOpen}
        onRequestClose={closeDetailModal}
        className="admin-course-detail-modal"
        overlayClassName="admin-course-detail-overlay"
        contentLabel="Chi tiết Khóa học"
      >
        {selectedCourseDetail && (
          <div className="admin-modal-content-wrapper">
            <h2 className="admin-modal-title">
              Chi tiết Khóa học: {selectedCourseDetail.name}
            </h2>
            <button
              className="admin-modal-close-button"
              onClick={closeDetailModal}
            >
              &times;
            </button>
            <div className="admin-modal-body-content">
              <div className="admin-detail-item">
                <strong>Tên khóa học:</strong> {selectedCourseDetail.name}
              </div>
              <div className="admin-detail-item">
                <strong>Mô tả:</strong> {selectedCourseDetail.description}
              </div>
              <div className="admin-detail-item">
                <strong>Giáo viên:</strong>{" "}
                {teachersData[selectedCourseDetail.id]?.name || "N/A"}{" "}
                {teachersData[selectedCourseDetail.id]?.email &&
                  `(${teachersData[selectedCourseDetail.id]?.email})`}
              </div>
              <div className="admin-detail-item">
                <strong>Thể loại:</strong> {selectedCourseDetail.category}
              </div>
              <div className="admin-detail-item">
                <strong>Trạng thái:</strong>{" "}
                <span
                  className={`admin-status-badge admin-status-${selectedCourseDetail.status?.toLowerCase()}`}
                >
                  {selectedCourseDetail.status}
                </span>
              </div>
              <div className="admin-detail-item">
                <strong>Giá gốc:</strong>{" "}
                {selectedCourseDetail.price?.toLocaleString("vi-VN")} VNĐ
              </div>
              <div className="admin-detail-item">
                <strong>Khuyến mãi:</strong>{" "}
                {selectedCourseDetail.promotion?.discount_value
                  ? `${
                      selectedCourseDetail.promotion.discount_value
                    }% (Áp dụng từ ${new Date(
                      selectedCourseDetail.promotion.start_date
                    ).toLocaleDateString()} đến ${new Date(
                      selectedCourseDetail.promotion.end_date
                    ).toLocaleDateString()})`
                  : "Không có"}
              </div>
              <div className="admin-detail-item admin-highlight">
                <strong>Giá sau khuyến mãi:</strong>{" "}
                {selectedCourseDetail.promotion?.discount_value
                  ? (
                      selectedCourseDetail.price *
                      (1 - selectedCourseDetail.promotion.discount_value / 100)
                    ).toLocaleString("vi-VN") + " VNĐ"
                  : selectedCourseDetail.price?.toLocaleString("vi-VN") +
                    " VNĐ"}
              </div>
              <div className="admin-detail-item">
                <strong>Ảnh đại diện:</strong>{" "}
                {selectedCourseDetail.image ? (
                  <img
                    src={getFullImageUrl(selectedCourseDetail.image)}
                    alt={selectedCourseDetail.name}
                    className="admin-modal-course-image"
                  />
                ) : (
                  <div className="admin-no-image-placeholder">Không có ảnh</div>
                )}
              </div>
            </div>
            <div className="admin-modal-footer">
              <button
                className="admin-btn-action admin-btn-secondary"
                onClick={closeDetailModal}
              >
                Đóng
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default CoursesAdmin;
