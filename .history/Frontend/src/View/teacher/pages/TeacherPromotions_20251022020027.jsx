import React, { useState, useEffect } from "react";
import {
  PlusCircle,
  Edit,
  Trash2,
  Tag,
  Calendar,
  Percent,
  Info,
  BookOpen,
  Loader2,
  XCircle,
  HelpCircle,
  Megaphone, // Added for hero section icon
} from "lucide-react";
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2"; // Import SweetAlert2
import "./tp-TeacherPromotions.css"; // Renamed CSS file

// Helper to format date for input fields (YYYY-MM-DD)
const formatDateForInput = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

// Helper to format date for display (DD/MM/YYYY)
const formatDateForDisplay = (dateString) => {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  if (isNaN(date)) return "Invalid Date"; // Handle invalid date strings
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

// NEW HELPER: Normalize a Date object to the start of its day (00:00:00.000) in local time
const normalizeDateToStartOfDay = (date) => {
  const d = new Date(date); // Create a new Date object to avoid modifying the original
  d.setHours(0, 0, 0, 0); // Set time to midnight local time
  return d;
};

export default function TeacherPromotions() {
  const [promotions, setPromotions] = useState([]);
  const [courses, setCourses] = useState([]);
  const [newPromotion, setNewPromotion] = useState({
    name: "",
    discount_value: "",
    start_date: "",
    end_date: "",
    courseId: "", // Will hold the selected course ID
  });
  const [isEditing, setIsEditing] = useState(false);
  const [currentPromotionId, setCurrentPromotionId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // --- Fetch promotions and courses ---
  const fetchTeacherData = async () => {
    try {
      setLoading(true);
      setError(null);

      const coursesData = await apiFetch("/teacher/course");
      setCourses(coursesData);

      const promotionsData = await apiFetch("/teacher/promotions");

      // Fetch course details for each promotion to get the name
      const promotionsWithCourseInfo = await Promise.all(
        promotionsData.map(async (promo) => {
          try {
            // Use the existing backend endpoint that returns the course object
            const courseDetails = await apiFetch(
              `/teacher/promotion/${promo.id}/course`
            );
            return {
              ...promo,
              courseName: courseDetails ? courseDetails.name : "Không xác định",
              courseId: courseDetails ? courseDetails.id : null, // Store courseId for editing
            };
          } catch (err) {
            console.error(
              `Lỗi khi lấy thông tin khóa học cho khuyến mãi ID ${promo.id}:`,
              err
            );
            return { ...promo, courseName: "Không xác định", courseId: null };
          }
        })
      );

      setPromotions(promotionsWithCourseInfo);
    } catch (err) {
      console.error("Lỗi khi tải dữ liệu:", err);
      setError(err.message || "Không thể tải dữ liệu. Vui lòng thử lại."); // Use error.message from apiFetch
      Swal.fire({
        title: "Lỗi!",
        text: err.message || "Không thể tải dữ liệu. Vui lòng thử lại.",
        icon: "error",
        confirmButtonColor: "#e63757",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeacherData();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewPromotion((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleOpenCreateModal = () => {
    setIsEditing(false);
    setCurrentPromotionId(null);
    setNewPromotion({
      name: "",
      discount_value: "",
      start_date: "",
      end_date: "",
      courseId: "",
    });
    setIsModalOpen(true);
    setError(null); // Clear previous errors
  };

  const handleOpenEditModal = (promotion) => {
    setIsEditing(true);
    setCurrentPromotionId(promotion.id);
    setNewPromotion({
      name: promotion.name,
      discount_value: promotion.discount_value,
      start_date: formatDateForInput(promotion.start_date),
      end_date: formatDateForInput(promotion.end_date),
      courseId: promotion.courseId || "", // Populate courseId for display/reference
    });
    setIsModalOpen(true);
    setError(null); // Clear previous errors
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setNewPromotion({
      name: "",
      discount_value: "",
      start_date: "",
      end_date: "",
      courseId: "",
    });
    setIsEditing(false);
    setCurrentPromotionId(null);
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null); // Clear previous errors

    // --- 1. Basic Field Validation ---
    if (
      !newPromotion.name ||
      !newPromotion.discount_value ||
      !newPromotion.start_date ||
      !newPromotion.end_date ||
      (!isEditing && !newPromotion.courseId) // courseId is required only for creation
    ) {
      setError("Vui lòng điền đầy đủ thông tin khuyến mãi và chọn khóa học.");
      return;
    }

    const discountValue = parseFloat(newPromotion.discount_value);
    if (isNaN(discountValue) || discountValue <= 0 || discountValue > 100) {
      setError("Mức giảm giá phải là một số từ 1 đến 100.");
      return;
    }

    // --- 2. Date Validation ---
    // Normalize all dates to start of day for accurate comparison
    const submittedStartDate = normalizeDateToStartOfDay(
      newPromotion.start_date
    );
    const submittedEndDate = normalizeDateToStartOfDay(newPromotion.end_date);
    const today = normalizeDateToStartOfDay(new Date());

    if (isNaN(submittedStartDate) || isNaN(submittedEndDate)) {
      setError("Ngày bắt đầu hoặc ngày kết thúc không hợp lệ.");
      return;
    }

    // End date must be after start date (strict check for actual day)
    if (submittedStartDate >= submittedEndDate) {
      setError("Ngày kết thúc phải sau ngày bắt đầu.");
      return;
    }

    // For new promotions, start date cannot be in the past
    if (!isEditing && submittedStartDate < today) {
      setError("Ngày bắt đầu của khuyến mãi mới không được trong quá khứ.");
      return;
    }
    // If editing, and the start date is moved to a past date that wasn't previously a past date.
    if (isEditing) {
      const originalPromo = promotions.find((p) => p.id === currentPromotionId);
      const originalStartDate = originalPromo
        ? normalizeDateToStartOfDay(new Date(originalPromo.start_date))
        : null;

      // If the submitted start date is in the past AND (there was no original start date OR the original was today or in the future)
      if (
        submittedStartDate < today &&
        (originalStartDate === null || originalStartDate >= today)
      ) {
        setError(
          "Ngày bắt đầu của khuyến mãi không được lùi về quá khứ so với hôm nay."
        );
        return;
      }
    }

    // --- 3. Overlapping Promotions Validation ---
    const selectedCourseId = parseInt(newPromotion.courseId); // Ensure it's a number

    // Filter promotions for the selected course, excluding the current one if editing
    const relevantPromotions = promotions.filter(
      (promo) =>
        promo.courseId === selectedCourseId &&
        (isEditing ? promo.id !== currentPromotionId : true)
    );

    const hasOverlap = relevantPromotions.some((promo) => {
      const existingStartDate = normalizeDateToStartOfDay(
        new Date(promo.start_date)
      );
      const existingEndDate = normalizeDateToStartOfDay(
        new Date(promo.end_date)
      );

      // Check for overlap: [submittedStartDate, submittedEndDate] and [existingStartDate, existingEndDate]
      // Overlap occurs if (submittedStartDate <= existingEndDate) AND (submittedEndDate >= existingStartDate)
      return (
        submittedStartDate <= existingEndDate &&
        submittedEndDate >= existingStartDate
      );
    });

    if (hasOverlap) {
      const courseName =
        courses.find((c) => c.id === selectedCourseId)?.name || "khóa học này";
      setError(
        `Đã có khuyến mãi khác đang hoạt động trong khoảng thời gian này cho khóa học '${courseName}'. Vui lòng chọn khoảng thời gian khác.`
      );
      return;
    }

    // If all validations pass, proceed with API call
    try {
      setLoading(true);

      const promotionPayload = {
        name: newPromotion.name,
        discount_value: discountValue,
        // Send dates in YYYY-MM-DD format as required by backend
        start_date: newPromotion.start_date,
        end_date: newPromotion.end_date,
      };

      if (isEditing) {
        await apiFetch(`/teacher/update/promotion/${currentPromotionId}`, {
          method: "PUT",
          body: promotionPayload, // apiFetch will automatically stringify this object and set Content-Type: application/json
        });
        Swal.fire(
          "Cập nhật thành công!",
          "Khuyến mãi của bạn đã được cập nhật.",
          "success"
        );
      } else {
        await apiFetch(
          `/teacher/add/promotion/course/${newPromotion.courseId}`,
          {
            method: "POST",
            body: promotionPayload, // apiFetch will automatically stringify this object and set Content-Type: application/json
          }
        );
        Swal.fire("Thêm thành công!", "Khuyến mãi mới đã được tạo.", "success");
      }

      await fetchTeacherData(); // Refresh data
      handleCloseModal();
    } catch (err) {
      console.error("Lỗi khi gửi dữ liệu:", err);
      // Use error.message from apiFetch
      setError(
        err.message || "Có lỗi xảy ra khi lưu khuyến mãi. Vui lòng thử lại."
      );
      Swal.fire({
        title: "Lỗi!",
        text:
          err.message || "Có lỗi xảy ra khi lưu khuyến mãi. Vui lòng thử lại.",
        icon: "error",
        confirmButtonColor: "#e63757",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    Swal.fire({
      title: "Bạn có chắc chắn muốn xóa?",
      text: "Bạn sẽ không thể hoàn tác thao tác này!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Vâng, xóa nó!",
      cancelButtonText: "Hủy bỏ",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          setLoading(true);
          setError(null);
          await apiFetch(`/teacher/delete/promotion/${id}`, {
            method: "DELETE",
          });
          Swal.fire("Đã xóa!", "Khuyến mãi đã được xóa thành công.", "success");
          await fetchTeacherData(); // Refresh data
        } catch (err) {
          console.error("Lỗi khi xóa khuyến mãi:", err);
          setError(
            err.message || "Không thể xóa khuyến mãi. Vui lòng thử lại."
          );
          Swal.fire({
            title: "Lỗi!",
            text: err.message || "Không thể xóa khuyến mãi. Vui lòng thử lại.",
            icon: "error",
            confirmButtonColor: "#e63757",
          });
        } finally {
          setLoading(false);
        }
      }
    });
  };

  const getPromotionStatus = (promo) => {
    // Normalize dates for status calculation too
    const now = normalizeDateToStartOfDay(new Date());
    const startDate = normalizeDateToStartOfDay(new Date(promo.start_date));
    const endDate = normalizeDateToStartOfDay(new Date(promo.end_date));

    if (isNaN(startDate) || isNaN(endDate))
      return { text: "Không rõ", class: "tp-status-inactive" };

    if (now < startDate)
      return { text: "Sắp diễn ra", class: "tp-status-upcoming" };
    if (now <= endDate)
      // Now is on or after start date AND on or before end date
      return { text: "Đang hoạt động", class: "tp-status-active" };
    return { text: "Đã kết thúc", class: "tp-status-inactive" };
  };

  if (loading && promotions.length === 0 && !error)
    return (
      <div className="tp-container tp-loading-message">
        <Loader2 className="animate-spin" size={30} /> Đang tải dữ liệu...
      </div>
    );

  if (error && promotions.length === 0 && !loading)
    return (
      <div className="tp-container tp-error-message">
        <XCircle size={30} /> {error}
      </div>
    );

  return (
    <div className="tp-container">
      {/* Hero Section */}
      <div className="tp-hero-section">
        <div className="tp-hero-section-content">
          <h1>
            <Megaphone size={48} /> Quản Lý Khuyến Mãi Hiệu Quả
          </h1>
          <p>
            Tạo, chỉnh sửa và theo dõi các chương trình khuyến mãi cho khóa học
            của bạn một cách dễ dàng. Thu hút học viên mới và tăng doanh thu với
            các ưu đãi hấp dẫn!
          </p>
          <button
            onClick={handleOpenCreateModal}
            className="tp-hero-action-btn"
          >
            <PlusCircle size={20} /> Bắt Đầu Tạo Khuyến Mãi
          </button>
        </div>
      </div>

      <div className="tp-add-promotion-section">
        <button
          onClick={handleOpenCreateModal}
          className="tp-add-promotion-btn"
        >
          <PlusCircle size={20} /> Tạo Khuyến Mãi Mới
        </button>
      </div>

      {isModalOpen && (
        <div className="tp-modal-overlay" onClick={handleCloseModal}>
          <div
            className="tp-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="tp-modal-header">
              <h2>
                {isEditing ? "Chỉnh Sửa Khuyến Mãi" : "Tạo Khuyến Mãi Mới"}
              </h2>
              <button className="tp-modal-close-btn" onClick={handleCloseModal}>
                &times;
              </button>
            </div>
            <form onSubmit={handleSubmit} className="tp-promotion-form">
              {error && (
                <div className="tp-alert tp-alert-error">
                  <XCircle size={20} /> {error}
                </div>
              )}

              <div className="tp-form-group">
                <label>
                  <Tag size={16} /> Tên khuyến mãi:
                </label>
                <input
                  type="text"
                  name="name"
                  value={newPromotion.name}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="tp-form-group">
                <label>
                  <Percent size={16} /> Mức giảm giá (%):
                </label>
                <input
                  type="number"
                  name="discount_value"
                  value={newPromotion.discount_value}
                  onChange={handleInputChange}
                  min="1"
                  max="100"
                  required
                />
              </div>

              <div className="tp-form-group">
                <label>
                  <BookOpen size={16} /> Áp dụng cho khóa học:
                  {!isEditing && courses.length === 0 && (
                    <span className="tp-info-text">
                      <HelpCircle size={14} /> Bạn cần có khóa học để tạo khuyến
                      mãi.
                    </span>
                  )}
                </label>
                <select
                  name="courseId"
                  value={newPromotion.courseId}
                  onChange={handleInputChange}
                  required={!isEditing} // Only required for new promotions
                  disabled={isEditing || courses.length === 0} // Disable if editing or no courses
                >
                  <option value="">-- Chọn khóa học --</option>
                  {courses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.name}
                    </option>
                  ))}
                </select>
                {isEditing && (
                  <p className="tp-info-text">
                    <Info size={14} /> Khóa học của khuyến mãi không thể thay
                    đổi khi chỉnh sửa.
                  </p>
                )}
              </div>

              <div className="tp-form-group">
                <label>
                  <Calendar size={16} /> Ngày bắt đầu:
                </label>
                <input
                  type="date"
                  name="start_date"
                  value={newPromotion.start_date}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="tp-form-group">
                <label>
                  <Calendar size={16} /> Ngày kết thúc:
                </label>
                <input
                  type="date"
                  name="end_date"
                  value={newPromotion.end_date}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="tp-form-actions">
                <button
                  type="submit"
                  className="tp-btn tp-btn-primary"
                  disabled={loading}
                >
                  {loading ? (
                    <Loader2 className="animate-spin" size={18} />
                  ) : isEditing ? (
                    <Edit size={18} />
                  ) : (
                    <PlusCircle size={18} />
                  )}
                  {loading
                    ? "Đang xử lý..."
                    : isEditing
                    ? "Cập Nhật Khuyến Mãi"
                    : "Thêm Khuyến Mãi"}
                </button>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="tp-btn tp-btn-secondary"
                  disabled={loading}
                >
                  Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="tp-list-card">
        <h2>Danh sách Khuyến Mãi Hiện Có</h2>
        {loading && promotions.length === 0 ? (
          <div className="tp-loading-message">
            <Loader2 className="animate-spin" size={30} /> Đang tải khuyến
            mãi...
          </div>
        ) : promotions.length === 0 && !loading && !error ? (
          <p className="tp-empty-state">
            <Info size={30} className="tp-empty-state-icon" /> Chưa có khuyến
            mãi nào
          </p>
        ) : (
          <ul className="tp-promotion-list">
            {promotions.map((promo) => {
              const status = getPromotionStatus(promo);
              return (
                <li
                  key={promo.id}
                  className={`tp-promotion-item ${status.class}`}
                >
                  <div className="tp-promotion-info">
                    <h3>
                      <Tag size={18} /> {promo.name}
                    </h3>
                    <p>
                      <Percent size={16} /> Giảm giá:{" "}
                      <strong>{promo.discount_value}%</strong>
                    </p>
                    <p>
                      <BookOpen size={16} /> Khóa học:{" "}
                      <strong>{promo.courseName || "Không xác định"}</strong>
                    </p>
                    <p>
                      <Calendar size={16} />{" "}
                      {formatDateForDisplay(promo.start_date)} →{" "}
                      {formatDateForDisplay(promo.end_date)}
                    </p>
                    <p className="tp-promotion-status-line">
                      Trạng thái:{" "}
                      <span className={`tp-status-badge ${status.class}`}>
                        {status.text}
                      </span>
                    </p>
                  </div>
                  <div className="tp-promotion-actions">
                    <button
                      onClick={() => handleOpenEditModal(promo)}
                      className="tp-btn tp-btn-icon tp-btn-edit"
                    >
                      <Edit size={18} /> Chỉnh sửa
                    </button>
                    <button
                      onClick={() => handleDelete(promo.id)}
                      className="tp-btn tp-btn-icon tp-btn-delete"
                    >
                      <Trash2 size={18} /> Xóa
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
