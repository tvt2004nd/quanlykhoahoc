import React, {
  useEffect,
  useState,
  useCallback,
  useMemo,
  useRef,
} from "react";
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
  const [selectedStatus, setSelectedStatus] = useState("All"); // NEW: State for status filter

  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedCourseDetail, setSelectedCourseDetail] = useState(null);

  // State for pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10); // Number of items to display per page

  const fetchingTeacherIds = useRef(new Set()); // To prevent duplicate teacher fetches

  const getFullImageUrl = useCallback((imageFilename) => {
    if (!imageFilename) return null;
    return `http://localhost:8080/uploads/${imageFilename}`;
  }, []);

  const fetchTeacherForCourse = useCallback(
    async (courseId, teacherId) => {
      if (!teacherId) return null; // If no teacherId, no need to fetch

      // If already in cache, return immediately
      if (teachersData[courseId]) {
        return teachersData[courseId];
      }

      // If already fetching, return a placeholder
      if (fetchingTeacherIds.current.has(teacherId)) {
        return { name: "Đang tải...", email: "" };
      }

      fetchingTeacherIds.current.add(teacherId);
      try {
        // Assuming the API endpoint for a single teacher is like /admin/user/detail/:id
        // If it's different, adjust this line
        const teacherUser = await apiFetch(`/admin/user/detail/${teacherId}`);
        setTeachersData((prev) => ({ ...prev, [courseId]: teacherUser }));
        return teacherUser;
      } catch (teacherErr) {
        console.warn(
          `Could not fetch teacher ${teacherId} for course ${courseId}:`,
          teacherErr
        );
        setTeachersData((prev) => ({
          ...prev,
          [courseId]: { name: "Lỗi tải giáo viên", email: "" },
        }));
        return null;
      } finally {
        fetchingTeacherIds.current.delete(teacherId);
      }
    },
    [teachersData]
  ); // Only re-run if teachersData changes (which it does via setTeachersData)

  const fetchAllCourses = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiFetch("/admin/courses");
      setCourses(data);

      // Collect all unique teacher IDs to fetch them efficiently
      const uniqueTeacherIds = new Set();
      data.forEach((course) => {
        // Assuming course.teacher is an object with an 'id' or just the teacher ID
        if (
          typeof course.teacher === "object" &&
          course.teacher !== null &&
          course.teacher.id
        ) {
          uniqueTeacherIds.add(course.teacher.id);
        } else if (typeof course.teacher === "number") {
          uniqueTeacherIds.add(course.teacher);
        }
      });

      const teachersMap = {};
      const fetchPromises = Array.from(uniqueTeacherIds).map(
        async (teacherId) => {
          try {
            const teacherUser = await apiFetch(
              `/admin/user/detail/${teacherId}`
            );
            // Find all courses associated with this teacher ID and store the teacher data
            data
              .filter(
                (c) =>
                  (typeof c.teacher === "object" &&
                    c.teacher !== null &&
                    c.teacher.id === teacherId) ||
                  (typeof c.teacher === "number" && c.teacher === teacherId)
              )
              .forEach((c) => {
                teachersMap[c.id] = teacherUser;
              });
          } catch (teacherErr) {
            console.warn(`Could not fetch teacher ${teacherId}:`, teacherErr);
            // Assign error placeholder to all courses by this teacher
            data
              .filter(
                (c) =>
                  (typeof c.teacher === "object" &&
                    c.teacher !== null &&
                    c.teacher.id === teacherId) ||
                  (typeof c.teacher === "number" && c.teacher === teacherId)
              )
              .forEach((c) => {
                teachersMap[c.id] = { name: "Lỗi tải giáo viên", email: "" };
              });
          }
        }
      );
      await Promise.all(fetchPromises);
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
      const courseStatus = course.status?.toLowerCase() || "";
      const searchLower = searchTerm.toLowerCase();

      const matchesSearch =
        courseName.includes(searchLower) ||
        teacherName.includes(searchLower) ||
        courseCategory.includes(searchLower);

      const matchesCategory =
        selectedCategory === "All" || course.category === selectedCategory;

      const matchesStatus =
        selectedStatus === "All" ||
        courseStatus === selectedStatus.toLowerCase();

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [courses, teachersData, searchTerm, selectedCategory, selectedStatus]); // Add selectedStatus to dependencies

  const uniqueCategories = useMemo(() => {
    return ["All", ...new Set(courses.map((c) => c.category))];
  }, [courses]);

  const uniqueStatuses = useMemo(() => {
    // Collect all unique statuses and add 'All'
    const statuses = new Set(courses.map((c) => c.status));
    return ["All", ...Array.from(statuses)];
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
  }, [searchTerm, selectedCategory, selectedStatus]); // Add selectedStatus to dependencies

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
    <div className="admin-page-container">
      {" "}
      {/* Use admin-page-container for consistent styling */}
      <h1 className="admin-page-title">Quản lý Khóa học</h1>
      <div className="admin-controls">
        {" "}
        {/* Use admin-controls for filter bar */}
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
          className="admin-select-filter" // Consistent class name
        >
          {uniqueCategories.map((cat) => (
            <option key={cat} value={cat}>
              {cat === "All" ? "Tất cả thể loại" : cat}
            </option>
          ))}
        </select>
        {/* NEW: Status Filter */}
        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="admin-select-filter"
        >
          {uniqueStatuses.map((status) => (
            <option key={status} value={status}>
              {status === "All" ? "Tất cả trạng thái" : status}
            </option>
          ))}
        </select>
      </div>
      {filteredCourses.length === 0 ? (
        <p className="admin-no-data-message">
          {" "}
          {/* Consistent class name */}
          Không có khóa học nào phù hợp.
        </p>
      ) : (
        <>
          <div className="admin-table-wrapper">
            {" "}
            {/* Consistent class name */}
            <table className="admin-data-table">
              {" "}
              {/* Consistent class name */}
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
                          className={`payment-status ${
                            // Reuse payment-status for consistency
                            course.status?.toLowerCase() === "active"
                              ? "success"
                              : course.status?.toLowerCase() === "waiting"
                              ? "pending"
                              : "failed" // Assuming 'Failed' for other statuses
                          }`}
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
            <div className="pagination-fixed-bottom">
              {" "}
              {/* Use consistent class name */}
              <div className="admin-pagination">
                <button
                  onClick={() => paginate(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="admin-pagination-button"
                >
                  <IoIosArrowBack />
                </button>
                <span>
                  Trang {currentPage} trên {totalPages}
                </span>
                <button
                  onClick={() => paginate(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="admin-pagination-button"
                >
                  <IoIosArrowForward />
                </button>
              </div>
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
                  className={`payment-status ${
                    // Reuse payment-status for consistency
                    selectedCourseDetail.status?.toLowerCase() === "active"
                      ? "success"
                      : selectedCourseDetail.status?.toLowerCase() === "waiting"
                      ? "pending"
                      : "failed"
                  }`}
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
