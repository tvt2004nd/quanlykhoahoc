import React, { useState, useEffect } from "react";
import { apiFetch } from "../../../api";
import "./Courses.css";
import MyCourses from "../../student/pages/MyCourses";

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [formData, setFormData] = useState({
    id: null,
    name: "",
    description: "",
    price: "",
    category: "",
    imageCourse: null,
  });
  const [previewImage, setPreviewImage] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState("");

  // 🔹 Load danh sách khóa học
  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      const res = await apiFetch("/teacher/course", { method: "GET" });
      const data = await res.json();
      setCourses(data);
    } catch (err) {
      console.error("Lỗi tải danh sách:", err);
    }
  };

  // 🔹 Xử lý thay đổi input
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "imageCourse") {
      setFormData({ ...formData, imageCourse: files[0] });
      setPreviewImage(URL.createObjectURL(files[0]));
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  // 🔹 Reset form
  const resetForm = () => {
    setFormData({
      id: null,
      name: "",
      description: "",
      price: "",
      category: "",
      imageCourse: null,
    });
    setPreviewImage(null);
    setIsEditing(false);
  };

  // 🔹 Thêm khóa học (POST /teacher/add/course)
  const handleAddCourse = async (e) => {
    e.preventDefault();
    try {
      const form = new FormData();
      form.append("name", formData.name);
      form.append("description", formData.description);
      form.append("price", formData.price);
      form.append("category", formData.category);
      if (formData.imageCourse)
        form.append("imageCourse", formData.imageCourse);

      const res = await apiFetch("/teacher/add/course", {
        method: "POST",
        body: form,
      });

      if (res.ok) {
        setMessage("✅ Thêm khóa học thành công!");
        loadCourses();
        resetForm();
      } else {
        setMessage("❌ Lỗi khi thêm khóa học");
      }
    } catch (error) {
      console.error("Lỗi thêm:", error);
      setMessage("❌ Có lỗi xảy ra!");
    }
  };

  // 🔹 Cập nhật khóa học (PUT /teacher/update/course/{id})
  const handleUpdateCourse = async (e) => {
    e.preventDefault();
    try {
      const form = new FormData();
      form.append("name", formData.name);
      form.append("description", formData.description);
      form.append("price", formData.price);
      form.append("category", formData.category);
      if (formData.imageCourse)
        form.append("imageCourse", formData.imageCourse);

      const res = await apiFetch(`/teacher/update/course/${formData.id}`, {
        method: "PUT",
        body: form,
      });

      if (res.ok) {
        setMessage("✅ Cập nhật khóa học thành công!");
        loadCourses();
        resetForm();
      } else {
        setMessage("❌ Lỗi khi cập nhật khóa học");
      }
    } catch (error) {
      console.error("Lỗi cập nhật:", error);
      setMessage("❌ Có lỗi xảy ra!");
    }
  };

  // 🔹 Chọn khóa học để chỉnh sửa
  const handleEdit = (course) => {
    setFormData({
      id: course.id,
      name: course.name,
      description: course.description,
      price: course.price,
      category: course.category,
      imageCourse: null,
    });
    setPreviewImage(
      course.image ? `http://localhost:8080/images/${course.image}` : null
    );
    setIsEditing(true);
    setMessage("");
  };

  // 🔹 Xóa khóa học
  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa khóa học này không?")) return;
    try {
      const res = await apiFetch(`/teacher/delete/course/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setMessage("🗑️ Xóa thành công!");
        loadCourses();
      } else {
        setMessage("❌ Xóa thất bại!");
      }
    } catch (error) {
      console.error("Lỗi xóa:", error);
      setMessage("❌ Có lỗi xảy ra!");
    }
  };

  return (
    <div className="courses-container">
      <h2>📘 Quản lý khóa học</h2>
      {message && <p className="message">{message}</p>}

      <form
        className="course-form"
        onSubmit={isEditing ? handleUpdateCourse : handleAddCourse}
        encType="multipart/form-data"
      >
        <input
          type="text"
          name="name"
          placeholder="Tên khóa học"
          value={formData.name}
          onChange={handleChange}
          required
        />
        <textarea
          name="description"
          placeholder="Mô tả khóa học"
          value={formData.description}
          onChange={handleChange}
          required
        ></textarea>
        <input
          type="number"
          name="price"
          placeholder="Giá"
          value={formData.price}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="category"
          placeholder="Danh mục"
          value={formData.category}
          onChange={handleChange}
          required
        />
        <input
          type="file"
          name="imageCourse"
          accept="image/*"
          onChange={handleChange}
        />

        {previewImage && (
          <div className="preview">
            <img src={previewImage} alt="preview" />
          </div>
        )}

        <button type="submit" className={isEditing ? "btn-update" : "btn-add"}>
          {isEditing ? "Cập nhật" : "Thêm mới"}
        </button>
        {isEditing && (
          <button type="button" className="btn-cancel" onClick={resetForm}>
            Hủy
          </button>
        )}
      </form>

      <div className="course-list">
        <h3>Danh sách khóa học</h3>
        <table>
          <thead>
            <tr>
              <th>Tên</th>
              <th>Mô tả</th>
              <th>Giá</th>
              <th>Danh mục</th>
              <th>Ảnh</th>
              <th>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {courses.length > 0 ? (
              courses.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td>{c.description}</td>
                  <td>{c.price}</td>
                  <td>{c.category}</td>
                  <td>
                    {c.image ? (
                      <img
                        src={`http://localhost:8080/images/${c.image}`}
                        alt={c.name}
                        className="course-thumb"
                      />
                    ) : (
                      "Không có ảnh"
                    )}
                  </td>
                  <td>
                    <button onClick={() => handleEdit(c)} className="btn-edit">
                      ✏️ Sửa
                    </button>
                    <button
                      onClick={() => handleDelete(c.id)}
                      className="btn-delete"
                    >
                      🗑️ Xóa
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6">Không có khóa học nào.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MyCoursesTh;
