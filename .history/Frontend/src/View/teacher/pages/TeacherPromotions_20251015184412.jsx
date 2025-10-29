import React, { useState, useEffect } from "react";
import { PlusCircle, Edit, Trash2, Tag, Calendar, Percent } from "lucide-react"; // Import icons
import "./TeacherPromotions.css"; // You'll need to create this CSS file

export default function TeacherPromotions() {
  const [promotions, setPromotions] = useState([]);
  const [newPromotion, setNewPromotion] = useState({
    name: "",
    discount: "", // Percentage discount
    startDate: "",
    endDate: "",
    isActive: true,
  });
  const [isEditing, setIsEditing] = useState(false);
  const [currentPromotionId, setCurrentPromotionId] = useState(null);

  // --- Dummy Data (replace with API calls later) ---
  useEffect(() => {
    // Simulate fetching promotions from an API
    const dummyData = [
      {
        id: "promo-001",
        name: "Giảm 20% Khóa Học Mới",
        discount: 20,
        startDate: "2023-10-26",
        endDate: "2023-11-15",
        isActive: true,
      },
      {
        id: "promo-002",
        name: "Ưu Đãi Đặc Biệt Tháng 11",
        discount: 15,
        startDate: "2023-11-01",
        endDate: "2023-11-30",
        isActive: true,
      },
      {
        id: "promo-003",
        name: "Flash Sale Cuối Tuần",
        discount: 30,
        startDate: "2023-10-20",
        endDate: "2023-10-22",
        isActive: false, // Already ended
      },
    ];
    setPromotions(dummyData);
  }, []);
  // --- End Dummy Data ---

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setNewPromotion((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (
      !newPromotion.name ||
      !newPromotion.discount ||
      !newPromotion.startDate ||
      !newPromotion.endDate
    ) {
      alert("Vui lòng điền đầy đủ thông tin khuyến mãi.");
      return;
    }

    if (isEditing) {
      setPromotions((prev) =>
        prev.map((promo) =>
          promo.id === currentPromotionId
            ? { ...newPromotion, id: currentPromotionId }
            : promo
        )
      );
      setIsEditing(false);
      setCurrentPromotionId(null);
    } else {
      setPromotions((prev) => [
        ...prev,
        { ...newPromotion, id: `promo-${Date.now()}` }, // Simple unique ID
      ]);
    }

    // Reset form
    setNewPromotion({
      name: "",
      discount: "",
      startDate: "",
      endDate: "",
      isActive: true,
    });
  };

  const handleEdit = (promotion) => {
    setNewPromotion({
      name: promotion.name,
      discount: promotion.discount,
      startDate: promotion.startDate,
      endDate: promotion.endDate,
      isActive: promotion.isActive,
    });
    setIsEditing(true);
    setCurrentPromotionId(promotion.id);
    window.scrollTo({ top: 0, behavior: "smooth" }); // Scroll to form
  };

  const handleDelete = (id) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa khuyến mãi này?")) {
      setPromotions((prev) => prev.filter((promo) => promo.id !== id));
    }
  };

  const handleCancelEdit = () => {
    setNewPromotion({
      name: "",
      discount: "",
      startDate: "",
      endDate: "",
      isActive: true,
    });
    setIsEditing(false);
    setCurrentPromotionId(null);
  };

  return (
    <div className="teacher-promotions-container">
      <h1>
        <Percent size={28} /> Quản lý Khuyến Mãi
      </h1>

      <div className="promotion-form-card">
        <h2>{isEditing ? "Chỉnh Sửa Khuyến Mãi" : "Tạo Khuyến Mãi Mới"}</h2>
        <form onSubmit={handleSubmit} className="promotion-form">
          <div className="form-group">
            <label htmlFor="name">
              <Tag size={16} /> Tên khuyến mãi:
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={newPromotion.name}
              onChange={handleInputChange}
              placeholder="Ví dụ: Giảm 20% cho khóa học A"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="discount">
              <Percent size={16} /> Mức giảm giá (%):
            </label>
            <input
              type="number"
              id="discount"
              name="discount"
              value={newPromotion.discount}
              onChange={handleInputChange}
              min="1"
              max="100"
              placeholder="Ví dụ: 20"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="startDate">
              <Calendar size={16} /> Ngày bắt đầu:
            </label>
            <input
              type="date"
              id="startDate"
              name="startDate"
              value={newPromotion.startDate}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="endDate">
              <Calendar size={16} /> Ngày kết thúc:
            </label>
            <input
              type="date"
              id="endDate"
              name="endDate"
              value={newPromotion.endDate}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="form-group checkbox-group">
            <input
              type="checkbox"
              id="isActive"
              name="isActive"
              checked={newPromotion.isActive}
              onChange={handleInputChange}
            />
            <label htmlFor="isActive">Kích hoạt</label>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              {isEditing ? <Edit size={18} /> : <PlusCircle size={18} />}
              {isEditing ? "Cập Nhật Khuyến Mãi" : "Thêm Khuyến Mãi"}
            </button>
            {isEditing && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="btn btn-secondary"
              >
                Hủy
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="promotion-list-card">
        <h2>Danh sách Khuyến Mãi Hiện Có</h2>
        {promotions.length === 0 ? (
          <p>Chưa có khuyến mãi nào được tạo.</p>
        ) : (
          <ul className="promotion-list">
            {promotions.map((promo) => (
              <li
                key={promo.id}
                className={`promotion-item ${
                  !promo.isActive ? "inactive" : ""
                }`}
              >
                <div className="promotion-info">
                  <h3>
                    <Tag size={18} /> {promo.name}
                  </h3>
                  <p>
                    <Percent size={16} /> Giảm giá: **{promo.discount}%**
                  </p>
                  <p>
                    <Calendar size={16} /> Thời gian: {promo.startDate} đến{" "}
                    {promo.endDate}
                  </p>
                  <p>
                    Trạng thái:{" "}
                    <span
                      className={
                        promo.isActive ? "status-active" : "status-inactive"
                      }
                    >
                      {promo.isActive
                        ? "Đang hoạt động"
                        : "Đã kết thúc / Không hoạt động"}
                    </span>
                  </p>
                </div>
                <div className="promotion-actions">
                  <button
                    onClick={() => handleEdit(promo)}
                    className="btn btn-icon btn-edit"
                    title="Chỉnh sửa"
                  >
                    <Edit size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(promo.id)}
                    className="btn btn-icon btn-delete"
                    title="Xóa"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
