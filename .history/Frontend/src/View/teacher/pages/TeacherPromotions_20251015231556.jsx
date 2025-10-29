import React, { useEffect, useState } from "react";
import { apiFetch } from "../../../utils/api.js";
import Swal from "sweetalert2";
import "./TeacherPromotions.css";

const TeacherPromotions = () => {
  const [promotions, setPromotions] = useState([]);
  const [courses, setCourses] = useState([]);
  const [formData, setFormData] = useState({
    id: null,
    discountPercent: "",
    startDate: "",
    endDate: "",
    courseId: "",
  });
  const [isEditing, setIsEditing] = useState(false);

  // ===============================
  // LẤY DANH SÁCH KHUYẾN MÃI + KHÓA HỌC
  // ===============================
  useEffect(() => {
    fetchPromotions();
    fetchMyCourses();
  }, []);

  const fetchPromotions = async () => {
    try {
      const res = await apiFetch("/teacher/promotions");
      setPromotions(res);
    } catch (error) {
      console.error("Error fetching promotions:", error);
    }
  };

  const fetchMyCourses = async () => {
    try {
      const res = await apiFetch("/teacher/course");
      setCourses(res);
    } catch (error) {
      console.error("Error fetching courses:", error);
    }
  };

  // ===============================
  // THÊM HOẶC CẬP NHẬT KHUYẾN MÃI
  // ===============================
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.courseId || !formData.discountPercent) {
      Swal.fire("Thiếu dữ liệu", "Vui lòng nhập đủ thông tin!", "warning");
      return;
    }

    try {
      if (isEditing) {
        await apiFetch(`/teacher/update/promotion/${formData.id}`, {
          method: "POST",
          body: JSON.stringify({
            discountPercent: formData.discountPercent,
            startDate: formData.startDate,
            endDate: formData.endDate,
          }),
          headers: { "Content-Type": "application/json" },
        });
        Swal.fire("Thành công", "Đã cập nhật khuyến mãi!", "success");
      } else {
        await apiFetch(`/teacher/add/promotion/course/${formData.courseId}`, {
          method: "POST",
          body: JSON.stringify({
            discountPercent: formData.discountPercent,
            startDate: formData.startDate,
            endDate: formData.endDate,
          }),
          headers: { "Content-Type": "application/json" },
        });
        Swal.fire("Thành công", "Đã thêm khuyến mãi!", "success");
      }

      setFormData({
        id: null,
        discountPercent: "",
        startDate: "",
        endDate: "",
        courseId: "",
      });
      setIsEditing(false);
      fetchPromotions();
    } catch (error) {
      console.error("Error saving promotion:", error);
      Swal.fire("Lỗi", "Không thể lưu khuyến mãi!", "error");
    }
  };

  // ===============================
  // XÓA KHUYẾN MÃI
  // ===============================
  const handleDelete = async (id) => {
    Swal.fire({
      title: "Bạn có chắc chắn muốn xóa?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Xóa",
      cancelButtonText: "Hủy",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await apiFetch(`/teacher/delete/promotion/${id}`, {
            method: "POST",
          });
          Swal.fire("Đã xóa!", "Khuyến mãi đã bị xóa.", "success");
          fetchPromotions();
        } catch (error) {
          console.error("Error deleting promotion:", error);
          Swal.fire("Lỗi", "Không thể xóa khuyến mãi!", "error");
        }
      }
    });
  };

  // ===============================
  // CHỈNH SỬA KHUYẾN MÃI
  // ===============================
  const handleEdit = (promotion) => {
    setFormData({
      id: promotion.id,
      discountPercent: promotion.discountPercent,
      startDate: promotion.startDate,
      endDate: promotion.endDate,
      courseId: promotion.course?.id || "",
    });
    setIsEditing(true);
  };

  return (
    <div className="promotions-container">
      <h2>🎁 Quản lý khuyến mãi của bạn</h2>

      <form className="promotion-form" onSubmit={handleSubmit}>
        <h3>
          {isEditing ? "✏️ Cập nhật khuyến mãi" : "➕ Thêm khuyến mãi mới"}
        </h3>

        <div className="form-group">
          <label>Khóa học</label>
          <select
            name="courseId"
            value={formData.courseId}
            onChange={(e) =>
              setFormData({ ...formData, courseId: e.target.value })
            }
            required
            disabled={isEditing}
          >
            <option value="">-- Chọn khóa học --</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Giảm giá (%)</label>
          <input
            type="number"
            name="discountPercent"
            value={formData.discountPercent}
            onChange={(e) =>
              setFormData({ ...formData, discountPercent: e.target.value })
            }
            required
            min="1"
            max="100"
          />
        </div>

        <div className="form-group">
          <label>Ngày bắt đầu</label>
          <input
            type="date"
            name="startDate"
            value={formData.startDate}
            onChange={(e) =>
              setFormData({ ...formData, startDate: e.target.value })
            }
          />
        </div>

        <div className="form-group">
          <label>Ngày kết thúc</label>
          <input
            type="date"
            name="endDate"
            value={formData.endDate}
            onChange={(e) =>
              setFormData({ ...formData, endDate: e.target.value })
            }
          />
        </div>

        <button type="submit" className="btn-submit">
          {isEditing ? "Cập nhật" : "Thêm mới"}
        </button>
        {isEditing && (
          <button
            type="button"
            className="btn-cancel"
            onClick={() => {
              setFormData({
                id: null,
                discountPercent: "",
                startDate: "",
                endDate: "",
                courseId: "",
              });
              setIsEditing(false);
            }}
          >
            Hủy
          </button>
        )}
      </form>

      <h3>📋 Danh sách khuyến mãi</h3>
      <table className="promotion-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Khóa học</th>
            <th>Giảm (%)</th>
            <th>Ngày bắt đầu</th>
            <th>Ngày kết thúc</th>
            <th>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {promotions.length === 0 ? (
            <tr>
              <td colSpan="6">Không có khuyến mãi nào.</td>
            </tr>
          ) : (
            promotions.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.course ? p.course.name : "Không có"}</td>
                <td>{p.discountPercent}%</td>
                <td>{p.startDate}</td>
                <td>{p.endDate}</td>
                <td>
                  <button className="btn-edit" onClick={() => handleEdit(p)}>
                    ✏️ Sửa
                  </button>
                  <button
                    className="btn-delete"
                    onClick={() => handleDelete(p.id)}
                  >
                    🗑️ Xóa
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default TeacherPromotions;
