import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
// import { apiFetch } from "../../../utils/api.js"; // Uncomment if you integrate actual API calls
// import Swal from "sweetalert2"; // Uncomment if you integrate actual API calls

export default function CourseForm() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const isEditing = !!courseId && courseId !== "new";
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: 0,
    status: "Draft",
    category: "",
  });

  useEffect(() => {
    if (isEditing) {
      // Logic fetch chi tiết khóa học theo courseId
      // In a real app, you would use apiFetch here:
      // const fetchCourseDetails = async () => {
      //   try {
      //     const data = await apiFetch(`/teacher/course/${courseId}`);
      //     setFormData(data);
      //   } catch (err) {
      //     console.error("Error fetching course details:", err);
      //     Swal.fire("Lỗi", err.message || "Không thể tải chi tiết khóa học.", "error");
      //   }
      // };
      // fetchCourseDetails();
      const existingCourse = {
        name: `Khóa học mẫu ID ${courseId}`,
        description: "Mô tả khóa học...",
        price: 500000,
        status: "Active",
        category: "Programming",
      };
      setFormData(existingCourse);
    }
  }, [courseId, isEditing]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // In a real app, you would use apiFetch here:
    // try {
    //   if (isEditing) {
    //     await apiFetch(`/teacher/update/course/${courseId}`, {
    //       method: "PUT",
    //       body: formData, // apiFetch will stringify this if it's a plain object
    //     });
    //     Swal.fire("Thành công!", "Cập nhật khóa học thành công!", "success");
    //   } else {
    //     await apiFetch("/teacher/add/course", {
    //       method: "POST",
    //       body: formData, // apiFetch will stringify this if it's a plain object
    //     });
    //     Swal.fire("Thành công!", "Tạo khóa học mới thành công!", "success");
    //   }
    //   navigate("/teacher/courses");
    // } catch (error) {
    //   console.error("Error saving course:", error);
    //   Swal.fire("Lỗi!", error.message || "Không thể lưu khóa học.", "error");
    // }

    if (isEditing) {
      alert("Cập nhật khóa học thành công!");
    } else {
      alert("Tạo khóa học mới thành công!");
    }
    navigate("/teacher/courses");
  };

  return (
    <div>
      <h1 className="page-title">
        {isEditing ? `Chỉnh sửa Khóa học ID: ${courseId}` : "Tạo Khóa học Mới"}
      </h1>

      <form
        onSubmit={handleSubmit}
        className="modern-auth-form"
        style={{ maxWidth: "600px" }}
      >
        <input
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Tên Khóa học"
          className="modern-input-field"
          required
        />
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Mô tả chi tiết"
          rows="5"
          className="modern-input-field"
          required
        />
        <input
          name="price"
          type="number"
          value={formData.price}
          onChange={handleChange}
          placeholder="Giá (VND)"
          className="modern-input-field"
          required
        />
        <select
          name="status"
          value={formData.status}
          onChange={handleChange}
          className="modern-input-field"
        >
          <option value="Draft">Draft (Bản nháp)</option>
          <option value="Active">Active (Hoạt động)</option>
        </select>
        <input
          name="category"
          value={formData.category}
          onChange={handleChange}
          placeholder="Danh mục"
          className="modern-input-field"
        />

        <button
          type="submit"
          className="modern-action-btn"
          style={{ backgroundColor: "#2e8b57" }}
        >
          {isEditing ? "Lưu Thay Đổi" : "Tạo Khóa học"}
        </button>
      </form>

      {isEditing && (
        <button
          onClick={() => navigate(`/teacher/courses/${courseId}/lessons`)}
          className="modern-action-btn"
          style={{ marginTop: "10px", backgroundColor: "#6c757d" }}
        >
          Quản lý Bài học & Quiz
        </button>
      )}
    </div>
  );
}
