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
} from "lucide-react";
import { apiFetch } from "../../../utils/api.js";
import "./TeacherPromotions.css";

const formatDateForInput = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export default function TeacherPromotions() {
  const [promotions, setPromotions] = useState([]);
  const [courses, setCourses] = useState([]);
  const [newPromotion, setNewPromotion] = useState({
    name: "",
    discount_value: "",
    start_date: "",
    end_date: "",
    courseId: "",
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

      // Lấy thêm tên khóa học cho từng khuyến mãi
      const promotionsWithCourseNames = await Promise.all(
        promotionsData.map(async (promo) => {
          try {
            const courseName = await apiFetch(
              `/teacher/promotion/${promo.id}/nameCourse`
            );
            return { ...promo, courseName };
          } catch (err) {
            console.error("Lỗi khi lấy tên khóa học:", err);
            return { ...promo, courseName: "Không xác định" };
          }
        })
      );

      setPromotions(promotionsWithCourseNames);
    } catch (err) {
      console.error("Lỗi khi tải dữ liệu:", err);
      setError("Không thể tải dữ liệu. Vui lòng thử lại.");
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
  };

  const handleOpenEditModal = (promotion) => {
    setIsEditing(true);
    setCurrentPromotionId(promotion.id);
    setNewPromotion({
      name: promotion.name,
      discount_value: promotion.discount_value,
      start_date: formatDateForInput(promotion.start_date),
      end_date: formatDateForInput(promotion.end_date),
      courseId: promotion.courseId || "",
    });
    setIsModalOpen(true);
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
    if (
      !newPromotion.name ||
      !newPromotion.discount_value ||
      !newPromotion.start_date ||
      !newPromotion.end_date ||
      (!isEditing && !newPromotion.courseId)
    ) {
      alert("Vui lòng điền đầy đủ thông tin khuyến mãi và chọn khóa học.");
      return;
    }

    const discountValue = parseFloat(newPromotion.discount_value);
    if (isNaN(discountValue) || discountValue <= 0 || discountValue > 100) {
      alert("Mức giảm giá phải là một số từ 1 đến 100.");
      return;
    }

    try {
      setLoading(true);
      const promotionPayload = {
        name: newPromotion.name,
        discount_value: discountValue,
        start_date: newPromotion.start_date,
        end_date: newPromotion.end_date,
      };

      if (isEditing) {
        await apiFetch(`/teacher/update/promotion/${currentPromotionId}`, {
          method: "PUT",
          body: JSON.stringify(promotionPayload),
        });
        alert("Cập nhật khuyến mãi thành công!");
      } else {
        await apiFetch(
          `/teacher/add/promotion/course/${newPromotion.courseId}`,
          {
            method: "POST",
            body: JSON.stringify(promotionPayload),
          }
        );
        alert("Thêm khuyến mãi thành công!");
      }

      await fetchTeacherData();
      handleCloseModal();
    } catch (err) {
      console.error("Lỗi khi gửi dữ liệu:", err);
      setError("Có lỗi xảy ra khi lưu khuyến mãi. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa khuyến mãi này?")) {
      try {
        setLoading(true);
        await apiFetch(`/teacher/delete/promotion/${id}`, {
          method: "DELETE",
        });
        alert("Xóa khuyến mãi thành công!");
        await fetchTeacherData();
      } catch (err) {
        console.error("Lỗi khi xóa khuyến mãi:", err);
        setError("Không thể xóa khuyến mãi. Vui lòng thử lại.");
      } finally {
        setLoading(false);
      }
    }
  };

  const getPromotionStatus = (promo) => {
    const now = new Date();
    const startDate = new Date(promo.start_date);
    const endDate = new Date(promo.end_date);

    if (isNaN(startDate) || isNaN(endDate))
      return { text: "Không rõ", class: "status-inactive" };

    if (now < startDate)
      return { text: "Sắp diễn ra", class: "status-upcoming" };
    if (now <= endDate)
      return { text: "Đang hoạt động", class: "status-active" };
    return { text: "Đã kết thúc", class: "status-inactive" };
  };

  if (loading && promotions.length === 0)
    return (
      <div className="teacher-promotions-container loading-message">
        <Loader2 className="animate-spin" size={30} /> Đang tải dữ liệu...
      </div>
    );

  if (error && promotions.length === 0)
    return (
      <div className="teacher-promotions-container error-message">
        <XCircle size={30} /> {error}
      </div>
    );

  return (
    <div className="teacher-promotions-container">
      <h1>
        <Percent size={28} /> Quản lý Khuyến Mãi
      </h1>

      <div className="add-promotion-section">
        <button onClick={handleOpenCreateModal} className="add-promotion-btn">
          <PlusCircle size={20} /> Tạo Khuyến Mãi Mới
        </button>
      </div>

      {isModalOpen && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                {isEditing ? "Chỉnh Sửa Khuyến Mãi" : "Tạo Khuyến Mãi Mới"}
              </h2>
              <button className="modal-close-btn" onClick={handleCloseModal}>
                &times;
              </button>
            </div>
            <form onSubmit={handleSubmit} className="promotion-form">
              <div className="form-group">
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

              <div className="form-group">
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

              <div className="form-group">
                <label>
                  <BookOpen size={16} /> Áp dụng cho khóa học:
                </label>
                <select
                  name="courseId"
                  value={newPromotion.courseId}
                  onChange={handleInputChange}
                  required={!isEditing}
                  disabled={isEditing || courses.length === 0}
                >
                  <option value="">-- Chọn khóa học --</option>
                  {courses.map((course) => (
                    <option key={course.courseId} value={course.courseId}>
                      {course.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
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

              <div className="form-group">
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

              <div className="form-actions">
                <button
                  type="submit"
                  className="btn btn-primary"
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
                  className="btn btn-secondary"
                  disabled={loading}
                >
                  Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="promotion-list-card">
        <h2>Danh sách Khuyến Mãi Hiện Có</h2>
        {promotions.length === 0 && !loading ? (
          <p className="empty-state">
            <Info size={30} className="empty-state-icon" /> Chưa có khuyến mãi
            nào
          </p>
        ) : (
          <ul className="promotion-list">
            {promotions.map((promo) => {
              const status = getPromotionStatus(promo);
              return (
                <li key={promo.id} className={`promotion-item ${status.class}`}>
                  <div className="promotion-info">
                    <h3>
                      <Tag size={18} /> {promo.name}
                    </h3>
                    <p>
                      <Percent size={16} /> Giảm giá:{" "}
                      <strong>{promo.discount_value}%</strong>
                    </p>
                    <p>
                      <BookOpen size={16} /> Khóa học:{" "}
                      <strong>{promo.courseName}</strong>
                    </p>
                    <p>
                      <Calendar size={16} /> {promo.start_date} →{" "}
                      {promo.end_date}
                    </p>
                    <p className="promotion-status-line">
                      Trạng thái:{" "}
                      <span className={`status-badge ${status.class}`}>
                        {status.text}
                      </span>
                    </p>
                  </div>
                  <div className="promotion-actions">
                    <button
                      onClick={() => handleOpenEditModal(promo)}
                      className="btn btn-icon btn-edit"
                    >
                      <Edit size={18} /> Chỉnh sửa
                    </button>
                    <button
                      onClick={() => handleDelete(promo.id)}
                      className="btn btn-icon btn-delete"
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
