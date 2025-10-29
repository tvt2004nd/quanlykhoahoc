import React, { useState, useEffect } from "react";
import { apiFetch } from "../../../utils/api.js";
import "./TeacherCourses.css";

export default function TeacherCourses() {
  const [courses, setCourses] = useState([]);
  const [formVisible, setFormVisible] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [message, setMessage] = useState(null); // hiển thị thông báo
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    imageCourse: null,
  });

  // Lấy danh sách khóa học
  const fetchCourses = async () => {
    try {
      const data = await apiFetch("/teacher/course", { method: "GET" });
      setCourses(data);
    } catch (err) {
      console.error("❌ Lỗi khi tải khóa học:", err.message);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  // Xử lý input
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "imageCourse" && files.length > 0) {
      const file = files[0];
      setFormData({ ...formData, imageCourse: file });
      setImagePreview(URL.createObjectURL(file));
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      price: "",
      category: "",
      imageCourse: null,
    });
    setImagePreview(null);
    setEditingCourse(null);
    setFormVisible(false);
  };

  // Hiển thị thông báo form (đẹp hơn alert)
  const showMessage = (text, type = "success") => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 3500);
  };

  // Thêm / Cập nhật khóa học
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const body = new FormData();
      const courseData = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        category: formData.category,
      };
      body.append(
        "course",
        new Blob([JSON.stringify(courseData)], { type: "application/json" })
      );
      if (formData.imageCourse)
        body.append("imageCourse", formData.imageCourse);

      if (editingCourse) {
        // PUT update
        await apiFetch(`/teacher/update/course/${editingCourse.id}`, {
          method: "PUT",
          body,
        });
        showMessage("✅ Cập nhật khóa học thành công!");
      } else {
        // POST create
        await apiFetch("/teacher/add/course", {
          method: "POST",
          body,
        });
        showMessage("✅ Thêm khóa học thành công!");
      }

      resetForm();
      fetchCourses();
    } catch (err) {
      showMessage("❌ Lỗi: " + err.message, "error");
    }
  };

  // Xóa khóa học
  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa khóa học này không?")) return;
    try {
      await apiFetch(`/teacher/course/${id}`, { method: "DELETE" });
      showMessage("🗑️ Đã xóa khóa học");
      fetchCourses();
    } catch (err) {
      showMessage("❌ Lỗi khi xóa: " + err.message, "error");
    }
  };

  // Bắt đầu sửa
  const handleEdit = (course) => {
    setEditingCourse(course);
    setFormData({
      name: course.name,
      description: course.description,
      price: course.price,
      category: course.category,
      imageCourse: null,
    });
    setImagePreview(
      course.image ? `http://localhost:8080/uploads/${course.image}` : null
    );
    setFormVisible(true);
  };

  return (
    <div className="teacher-courses-container">
      <h1>📚 Quản lý Khóa học</h1>

      {/* Hiển thị thông báo */}
      {message && <div className={`alert ${message.type}`}>{message.text}</div>}

      {/* Danh sách khóa học */}
      <div className="course-grid">
        {courses.map((course) => (
          <div key={course.id} className="course-card">
            <img
              src={
                course.image
                  ? `http://localhost:8080/uploads/${course.image}`
                  : "https://via.placeholder.com/300x180?text=No+Image"
              }
              alt={course.name}
              className="course-image"
            />
            <div className="course-info">
              <h3>{course.name}</h3>
              <p>{course.category}</p>
              <p className="price">{course.price.toLocaleString()} VND</p>
              <div className="course-actions">
                <button onClick={() => handleEdit(course)} className="edit-btn">
                  ✏️ Sửa
                </button>
                <button
                  onClick={() => handleDelete(course.id)}
                  className="delete-btn"
                >
                  🗑️ Xóa
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <button
        className="add-course-btn"
        onClick={() => setFormVisible(!formVisible)}
      >
        {formVisible ? "✖ Hủy" : "➕ Thêm Khóa học"}
      </button>

      {/* Form thêm/sửa */}
      {formVisible && (
        <form className="course-form" onSubmit={handleSubmit}>
          <h2>
            {editingCourse ? "✏️ Chỉnh sửa khóa học" : "➕ Thêm khóa học mới"}
          </h2>

          <input
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Tên khóa học"
            required
          />
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Mô tả chi tiết"
            required
          />
          <input
            name="price"
            type="number"
            value={formData.price}
            onChange={handleChange}
            placeholder="Giá (VND)"
            required
          />
          <input
            name="category"
            value={formData.category}
            onChange={handleChange}
            placeholder="Danh mục"
          />
          <input
            type="file"
            name="imageCourse"
            accept="image/*"
            onChange={handleChange}
          />

          {imagePreview && (
            <img src={imagePreview} alt="Preview" className="preview-image" />
          )}

          <button type="submit" className="submit-btn">
            {editingCourse ? "Lưu thay đổi" : "Tạo mới"}
          </button>
        </form>
      )}
    </div>
  );
}
