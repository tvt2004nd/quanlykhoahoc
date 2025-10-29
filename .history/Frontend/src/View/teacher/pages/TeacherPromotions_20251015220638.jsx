import React, { useState, useEffect } from "react";
import {
  PlusCircle,
  Edit,
  Trash2,
  Tag,
  Calendar,
  Percent,
  XCircle,
} from "lucide-react";
import "./TeacherPromotions.css"; // Make sure this CSS file exists
import { apiFetch } from "../../../utils/api.js"; // Adjust path if necessary
import Modal from "../../components/Modal"; // Assuming you have a Modal component

export default function TeacherPromotions() {
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentPromotion, setCurrentPromotion] = useState(null); // For editing
  const [formData, setFormData] = useState({
    name: "", // This field is not in your backend, consider adding or removing from UI
    discount_value: "",
    start_date: "",
    end_date: "",
    courseId: "", // To link promotion to a course
  });
  const [courses, setCourses] = useState([]); // To populate course dropdown for promotion creation

  const teacherId = 1; // **IMPORTANT: Replace with actual teacher ID from authenticated user**

  useEffect(() => {
    fetchPromotions();
    fetchTeacherCourses();
  }, [teacherId]);

  const fetchPromotions = async () => {
    setLoading(true);
    try {
      // Your backend returns promotions by teacherId
      const data = await apiFetch(`/teacher/${teacherId}/promotions`);
      setPromotions(data);
    } catch (err) {
      console.error("Lỗi khi tải khuyến mãi:", err);
      setError("Không thể tải danh sách khuyến mãi.");
    } finally {
      setLoading(false);
    }
  };

  const fetchTeacherCourses = async () => {
    try {
      // You'll need an API endpoint for a teacher's courses if not already available
      // For now, let's assume a dummy list or fetch all courses the teacher has created
      const data = await apiFetch(`/teacher/${teacherId}/courses`); // Assuming this endpoint exists
      setCourses(data);
      // If a teacher has many courses, you might want to consider a search/select input
    } catch (err) {
      console.error("Lỗi khi tải khóa học của giáo viên:", err);
    }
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

    if (now < start) {
      return { text: "Sắp diễn ra", className: "status-upcoming" };
    } else if (now >= start && now <= end) {
      return { text: "Đang hoạt động", className: "status-active" };
    } else {
      return { text: "Đã kết thúc", className: "status-inactive" };
    }
  };

  const handleAddPromotion = () => {
    setIsEditing(false);
    setCurrentPromotion(null);
    setFormData({
      name: "",
      discount_value: "",
      start_date: "",
      end_date: "",
      courseId: "",
    });
    setShowModal(true);
  };

  const handleEditPromotion = (promotion) => {
    setIsEditing(true);
    setCurrentPromotion(promotion);
    setFormData({
      name: promotion.name, // Assuming your backend promotion object has a 'name' field
      discount_value: promotion.discount_value,
      start_date: promotion.start_date,
      end_date: promotion.end_date,
      courseId: promotion.course ? promotion.course.id : "", // Pre-fill course if available
    });
    setShowModal(true);
  };

  const handleDeletePromotion = async (promotionId) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa khuyến mãi này không?")) {
      try {
        await apiFetch(`/teacher/delete/promotion/${promotionId}`, {
          method: "POST", // Your backend uses POST for delete
        });
        alert("Xóa khuyến mãi thành công!");
        fetchPromotions(); // Refresh the list
      } catch (err) {
        console.error("Lỗi khi xóa khuyến mãi:", err);
        alert("Không thể xóa khuyến mãi: " + err.message);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      discount_value: parseFloat(formData.discount_value),
      start_date: formData.start_date,
      end_date: formData.end_date,
      name: formData.name, // Ensure your backend Promotion entity has a 'name' field
    };

    if (
      !payload.discount_value ||
      !payload.start_date ||
      !payload.end_date ||
      !formData.courseId
    ) {
      alert("Vui lòng điền đầy đủ thông tin và chọn khóa học.");
      return;
    }

    try {
      if (isEditing) {
        await apiFetch(`/teacher/update/promotion/${currentPromotion.id}`, {
          method: "POST", // Your backend uses POST for update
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
      fetchPromotions(); // Refresh the list
    } catch (err) {
      console.error("Lỗi khi gửi khuyến mãi:", err);
      alert(
        "Không thể " +
          (isEditing ? "cập nhật" : "thêm") +
          " khuyến mãi: " +
          err.message
      );
    }
  };

  if (loading)
    return <div className="loading-message">Đang tải khuyến mãi...</div>;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div className="teacher-promotions-container">
      <h1>
        <Percent size={28} /> Quản lý Khuyến Mãi
      </h1>

      <div className="add-promotion-section">
        <button
          onClick={handleAddPromotion}
          className="btn btn-primary add-promotion-btn"
        >
          <PlusCircle size={20} /> Thêm Khuyến Mãi Mới
        </button>
      </div>

      <div className="promotion-list-card">
        <h2>Danh sách Khuyến Mãi Hiện Có</h2>
        {promotions.length === 0 ? (
          <p>Chưa có khuyến mãi nào được tạo.</p>
        ) : (
          <ul className="promotion-list">
            {promotions.map((promo) => {
              const status = getPromotionStatus(
                promo.start_date,
                promo.end_date
              );
              return (
                <li
                  key={promo.id}
                  className={`promotion-item ${status.className}`}
                >
                  <div className="promotion-info">
                    <h3>
                      <Tag size={18} /> {promo.name || "Chưa có tên"}{" "}
                      {/* Display name if available */}
                      <span className="course-link">
                        {" "}
                        (Khoá học: {promo.course ? promo.course.title : "N/A"})
                      </span>
                    </h3>
                    <p>
                      <Percent size={16} /> Giảm giá: **{promo.discount_value}
                      %**
                    </p>
                    <p>
                      <Calendar size={16} /> Thời gian: {promo.start_date} đến{" "}
                      {promo.end_date}
                    </p>
                    <p>
                      Trạng thái:{" "}
                      <span className={status.className}>{status.text}</span>
                    </p>
                  </div>
                  <div className="promotion-actions">
                    <button
                      onClick={() => handleEditPromotion(promo)}
                      className="btn btn-icon btn-edit"
                      title="Chỉnh sửa"
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      onClick={() => handleDeletePromotion(promo.id)}
                      className="btn btn-icon btn-delete"
                      title="Xóa"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <Modal
        show={showModal}
        onClose={() => setShowModal(false)}
        title={isEditing ? "Chỉnh Sửa Khuyến Mãi" : "Tạo Khuyến Mãi Mới"}
      >
        <form onSubmit={handleSubmit} className="promotion-form">
          {/* Consider if 'name' is necessary for promotions in your backend.
              If not, remove this input. Assuming it exists for now based on UI. */}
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
            >
              <option value="">-- Chọn khóa học --</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title}
                </option>
              ))}
            </select>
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
      </Modal>
    </div>
  );
}
