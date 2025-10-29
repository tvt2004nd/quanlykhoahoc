import React, { useState, useEffect } from "react";
import {
  PlusCircle,
  Edit,
  Trash2,
  Tag,
  Calendar,
  Percent,
  XCircle,
  BookOpen,
  Info, // Thêm icon Info
} from "lucide-react";
import "./TeacherPromotions.css"; // Make sure this CSS file exists
import { apiFetch } from "../../../utils/api.js"; // Adjust path if necessary

export default function TeacherPromotions() {
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentPromotion, setCurrentPromotion] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    discount_value: "",
    start_date: "",
    end_date: "",
    courseId: "", // To link promotion to a course
  });
  const [courses, setCourses] = useState([]); // To populate course dropdown for promotion creation
  // NEW: State to store course names fetched individually by promotion ID
  const [courseNames, setCourseNames] = useState({});

  useEffect(() => {
    fetchPromotions();
    fetchTeacherCourses();
  }, []);

  useEffect(() => {
    // NEW: Fetch course names for each promotion after promotions are loaded
    if (promotions.length > 0) {
      fetchCourseNamesForPromotions(promotions);
    }
  }, [promotions]); // Dependency on promotions state

  const fetchPromotions = async () => {
    setLoading(true);
    try {
      const data = await apiFetch(`/teacher/promotions`);
      // Sort promotions by status: Active first, then Upcoming, then Expired
      const sortedData = data.sort((a, b) => {
        const statusA = getPromotionStatus(a.start_date, a.end_date).text;
        const statusB = getPromotionStatus(b.start_date, b.end_date).text;

        const order = {
          "Đang hoạt động": 1,
          "Sắp diễn ra": 2,
          "Đã kết thúc": 3,
        };
        return order[statusA] - order[statusB];
      });
      setPromotions(sortedData);
    } catch (err) {
      console.error("Lỗi khi tải khuyến mãi:", err);
      setError("Không thể tải danh sách khuyến mãi.");
    } finally {
      setLoading(false);
    }
  };

  const fetchTeacherCourses = async () => {
    try {
      const data = await apiFetch(`/teacher/course`);
      setCourses(data);
    } catch (err) {
      console.error("Lỗi khi tải khóa học của giáo viên:", err);
    }
  };

  // NEW: Function to fetch course names for all promotions
  const fetchCourseNamesForPromotions = async (promos) => {
    const newCourseNames = {};
    for (const promo of promos) {
      try {
        // Calling the specific API endpoint for course name
        const courseName = await apiFetch(
          `/teacher/promotion/${promo.id}/nameCourse`
        );
        newCourseNames[promo.id] = courseName;
      } catch (err) {
        console.error(
          `Lỗi khi tải tên khóa học cho khuyến mãi ID ${promo.id}:`,
          err
        );
        newCourseNames[promo.id] = "Không xác định"; // Fallback
      }
    }
    setCourseNames(newCourseNames);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const getPromotionStatus = (startDate, endDate) => {
    const now = new Date();
    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999); // Ensure end date includes the whole day

    if (now < start) {
      return { text: "Sắp diễn ra", className: "status-upcoming" };
    } else if (now >= start && now <= end) {
      return { text: "Đang hoạt động", className: "status-active" };
    } else {
      return { text: "Đã kết thúc", className: "status-inactive" };
    }
  };

  const openAddModal = () => {
    setIsEditing(false);
    setCurrentPromotion(null);
    setFormData({
      name: "",
      discount_value: "",
      start_date: "",
      end_date: "",
      courseId: "", // Reset courseId for new promotion
    });
    setShowModal(true);
  };

  const openEditModal = (promotion) => {
    setIsEditing(true);
    setCurrentPromotion(promotion);
    setFormData({
      name: promotion.name || "",
      discount_value: promotion.discount_value,
      start_date: promotion.start_date,
      end_date: promotion.end_date,
      // When editing, the courseId should reflect the course the promotion is ALREADY linked to.
      // We rely on the initial 'promotions' fetch if the full course object is available,
      // or if we need to set it for the dropdown, we'd use 'promotion.course.id' if it exists.
      courseId: promotion.course ? promotion.course.id : "",
    });
    setShowModal(true);
  };

  const handleDeletePromotion = async (promotionId) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa khuyến mãi này không?")) {
      try {
        await apiFetch(`/teacher/delete/promotion/${promotionId}`, {
          method: "POST",
        });
        alert("Xóa khuyến mãi thành công!");
        fetchPromotions(); // Refresh the list
      } catch (err) {
        console.error("Lỗi khi xóa khuyến mãi:", err);
        alert(
          "Không thể xóa khuyến mãi: " + (err.message || "Lỗi không xác định.")
        );
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.discount_value ||
      !formData.start_date ||
      !formData.end_date ||
      (!isEditing && !formData.courseId) // courseId is only required for adding, not editing
    ) {
      alert("Vui lòng điền đầy đủ thông tin và chọn khóa học (nếu thêm mới).");
      return;
    }

    const payload = {
      name: formData.name,
      discount_value: parseFloat(formData.discount_value),
      start_date: formData.start_date,
      end_date: formData.end_date,
    };

    // Basic date validation
    if (new Date(formData.start_date) > new Date(formData.end_date)) {
      alert("Ngày bắt đầu không thể sau ngày kết thúc.");
      return;
    }

    try {
      if (isEditing) {
        await apiFetch(`/teacher/update/promotion/${currentPromotion.id}`, {
          method: "POST",
          body: JSON.stringify(payload),
        });
        alert("Cập nhật khuyến mãi thành công!");
      } else {
        await apiFetch(`/teacher/add/promotion/course/${formData.courseId}`, {
          method: "POST",
          body: JSON.stringify(payload),
        });
        alert("Thêm khuyến mãi thành công!");
      }
      setShowModal(false);
      fetchPromotions(); // Refresh the list, which will also re-fetch course names
    } catch (err) {
      console.error("Lỗi khi gửi khuyến mãi:", err);
      alert(
        "Không thể " +
          (isEditing ? "cập nhật" : "thêm") +
          " khuyến mãi: " +
          (err.message || "Lỗi không xác định.")
      );
    }
  };

  if (loading)
    return <div className="loading-message">Đang tải khuyến mãi...</div>;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div className="teacher-promotions-container">
      <h1>
        <Percent size={32} /> Quản lý Khuyến Mãi
      </h1>

      <div className="add-promotion-section">
        <button
          onClick={openAddModal}
          className="btn btn-primary add-promotion-btn"
        >
          <PlusCircle size={20} /> Thêm Khuyến Mãi Mới
        </button>
      </div>

      <div className="promotion-list-card">
        <h2>Danh sách Khuyến Mãi Hiện Có</h2>
        {promotions.length === 0 ? (
          <div className="empty-state">
            <Info size={48} className="empty-state-icon" />
            <p>Chưa có khuyến mãi nào được tạo.</p>
            <p>
              Hãy bắt đầu bằng cách thêm một khuyến mãi mới cho khóa học của
              bạn!
            </p>
          </div>
        ) : (
          <ul className="promotion-list">
            {promotions.map((promo) => {
              const status = getPromotionStatus(
                promo.start_date,
                promo.end_date
              );
              // NEW: Get course name from the `courseNames` state
              const displayedCourseName =
                courseNames[promo.id] || "Đang tải...";

              return (
                <li
                  key={promo.id}
                  className={`promotion-item ${status.className}`}
                >
                  <div className="promotion-info">
                    <h3>
                      <Tag size={18} />{" "}
                      {/* NEW: Prioritize promo.name, fall back to generic if empty */}
                      {promo.name ? promo.name : `Khuyến mãi #${promo.id}`}{" "}
                      <span className="course-title-display">
                        {" "}
                        (Khoá học: {displayedCourseName})
                      </span>
                    </h3>
                    <p>
                      <Percent size={16} /> Giảm giá: **{promo.discount_value}
                      %**
                    </p>
                    <p>
                      <Calendar size={16} /> Thời gian:{" "}
                      {new Date(promo.start_date).toLocaleDateString("vi-VN")}{" "}
                      đến {new Date(promo.end_date).toLocaleDateString("vi-VN")}
                    </p>
                    <p className="promotion-status-line">
                      Trạng thái:{" "}
                      <span className={`status-badge ${status.className}`}>
                        {status.text}
                      </span>
                    </p>
                  </div>
                  <div className="promotion-actions">
                    <button
                      onClick={() => openEditModal(promo)}
                      className="btn btn-icon btn-edit"
                      title="Chỉnh sửa"
                    >
                      <Edit size={18} /> Chỉnh sửa
                    </button>
                    <button
                      onClick={() => handleDeletePromotion(promo.id)}
                      className="btn btn-icon btn-delete"
                      title="Xóa"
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

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>
                {isEditing ? "Chỉnh Sửa Khuyến Mãi" : "Tạo Khuyến Mãi Mới"}
              </h2>
              <button
                className="modal-close-btn"
                onClick={() => setShowModal(false)}
              >
                <XCircle size={24} />
              </button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleSubmit} className="promotion-form">
                <div className="form-group">
                  <label htmlFor="name">
                    <Tag size={16} /> Tên khuyến mãi (Tùy chọn):
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Ví dụ: Giảm 20% cho khóa học A"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="discount_value">
                    <Percent size={16} /> Mức giảm giá (%):
                  </label>
                  <input
                    type="number"
                    id="discount_value"
                    name="discount_value"
                    value={formData.discount_value}
                    onChange={handleInputChange}
                    min="1"
                    max="100"
                    placeholder="Ví dụ: 20"
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="start_date">
                    <Calendar size={16} /> Ngày bắt đầu:
                  </label>
                  <input
                    type="date"
                    id="start_date"
                    name="start_date"
                    value={formData.start_date}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="end_date">
                    <Calendar size={16} /> Ngày kết thúc:
                  </label>
                  <input
                    type="date"
                    id="end_date"
                    name="end_date"
                    value={formData.end_date}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="courseId">
                    <BookOpen size={16} /> Áp dụng cho khóa học:
                  </label>
                  <select
                    id="courseId"
                    name="courseId"
                    value={formData.courseId}
                    onChange={handleInputChange}
                    required
                    // Disable select when editing, as promotion is tied to a specific course
                    disabled={isEditing}
                  >
                    <option value="">-- Chọn khóa học --</option>
                    {courses.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.title}
                      </option>
                    ))}
                  </select>
                  {isEditing && (
                    <p className="info-text">
                      <Info size={14} /> Bạn không thể thay đổi khóa học của
                      khuyến mãi khi chỉnh sửa.
                    </p>
                  )}
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn-primary">
                    {isEditing ? <Edit size={18} /> : <PlusCircle size={18} />}
                    {isEditing ? "Cập Nhật Khuyến Mãi" : "Thêm Khuyến Mãi"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="btn btn-secondary"
                  >
                    <XCircle size={18} /> Hủy
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
