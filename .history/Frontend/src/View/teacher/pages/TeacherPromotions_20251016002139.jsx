import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { apiFetch } from "../../../utils/api.js";
import "./TeacherPromotions.css";

const TeacherPromotions = () => {
  const [promotions, setPromotions] = useState([]);
  const [courses, setCourses] = useState([]);
  const [formData, setFormData] = useState({
    id: "",
    discount: "",
    startDate: "",
    endDate: "",
    courseId: "",
  });
  const [isEditing, setIsEditing] = useState(false);

  // Lấy danh sách khuyến mãi
  const fetchPromotions = async () => {
    try {
      const res = await apiFetch("/teacher/promotion");
      const data = await res.json();
      setPromotions(data);
    } catch (error) {
      console.error("Lỗi khi lấy khuyến mãi:", error);
    }
  };

  // Lấy danh sách khóa học của giáo viên
  const fetchCourses = async () => {
    try {
      const res = await apiFetch("/teacher/courses");
      const data = await res.json();
      setCourses(data);
    } catch (error) {
      console.error("Lỗi khi lấy danh sách khóa học:", error);
    }
  };

  useEffect(() => {
    fetchPromotions();
    fetchCourses();
  }, []);

  // Thêm hoặc cập nhật khuyến mãi
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const method = isEditing ? "PUT" : "POST";
      const url = isEditing
        ? `/teacher/promotion/${formData.id}`
        : "/teacher/promotion";

      const res = await apiFetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          discount: formData.discount,
          startDate: formData.startDate,
          endDate: formData.endDate,
          courseId: formData.courseId,
        }),
      });

      if (res.ok) {
        Swal.fire({
          icon: "success",
          title: isEditing ? "Cập nhật thành công!" : "Thêm thành công!",
          timer: 1200,
          showConfirmButton: false,
        });
        setFormData({
          id: "",
          discount: "",
          startDate: "",
          endDate: "",
          courseId: "",
        });
        setIsEditing(false);
        fetchPromotions();
      } else {
        throw new Error("Lỗi khi lưu khuyến mãi");
      }
    } catch (error) {
      console.error(error);
      Swal.fire("Lỗi!", "Không thể lưu khuyến mãi.", "error");
    }
  };

  // Sửa khuyến mãi
  const handleEdit = (promotion) => {
    setFormData({
      id: promotion.id,
      discount: promotion.discount,
      startDate: promotion.startDate,
      endDate: promotion.endDate,
      courseId: promotion.course ? promotion.course.id : "",
    });
    setIsEditing(true);
  };

  // Xóa khuyến mãi
  const handleDelete = async (id) => {
    const confirm = await Swal.fire({
      title: "Xác nhận xóa?",
      text: "Bạn có chắc chắn muốn xóa khuyến mãi này?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Xóa",
      cancelButtonText: "Hủy",
    });

    if (!confirm.isConfirmed) return;

    try {
      const res = await apiFetch(`/teacher/promotion/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        Swal.fire("Đã xóa!", "Khuyến mãi đã được xóa.", "success");
        fetchPromotions();
      } else {
        throw new Error("Lỗi khi xóa");
      }
    } catch (error) {
      console.error(error);
      Swal.fire("Lỗi!", "Không thể xóa khuyến mãi.", "error");
    }
  };

  return (
    <div className="promotion-container">
      <h2>Quản lý khuyến mãi</h2>

      {/* Form thêm/sửa */}
      <form onSubmit={handleSubmit} className="promotion-form">
        <div className="form-group">
          <label>Giảm giá (%)</label>
          <input
            type="number"
            value={formData.discount}
            onChange={(e) =>
              setFormData({ ...formData, discount: e.target.value })
            }
            required
          />
        </div>

        <div className="form-group">
          <label>Ngày bắt đầu</label>
          <input
            type="date"
            value={formData.startDate}
            onChange={(e) =>
              setFormData({ ...formData, startDate: e.target.value })
            }
            required
          />
        </div>

        <div className="form-group">
          <label>Ngày kết thúc</label>
          <input
            type="date"
            value={formData.endDate}
            onChange={(e) =>
              setFormData({ ...formData, endDate: e.target.value })
            }
            required
          />
        </div>

        <div className="form-group">
          <label>Khóa học</label>
          <select
            value={formData.courseId}
            onChange={(e) =>
              setFormData({ ...formData, courseId: e.target.value })
            }
            required
          >
            <option value="">-- Chọn khóa học --</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>

        <button type="submit" className="btn-submit">
          {isEditing ? "Cập nhật" : "Thêm mới"}
        </button>
      </form>

      {/* Danh sách khuyến mãi */}
      <table className="promotion-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Khóa học</th>
            <th>Giảm giá (%)</th>
            <th>Bắt đầu</th>
            <th>Kết thúc</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {promotions.length > 0 ? (
            promotions.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.course ? p.course.title : "Không có"}</td>
                <td>{p.discount}%</td>
                <td>{p.startDate}</td>
                <td>{p.endDate}</td>
                <td>
                  <button className="btn-edit" onClick={() => handleEdit(p)}>
                    Sửa
                  </button>
                  <button
                    className="btn-delete"
                    onClick={() => handleDelete(p.id)}
                  >
                    Xóa
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6" style={{ textAlign: "center" }}>
                Chưa có khuyến mãi nào
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default TeacherPromotions;
