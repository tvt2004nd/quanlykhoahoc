import React, { useEffect, useState } from "react";
import { apiFetch } from "../../../utils/api.js";
import "./Teachers.css";

function Teachers() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    birthday: "",
    password: "",
    avatarFile: null,
  });

  // Lấy danh sách giảng viên
  const fetchTeachers = async () => {
    setLoading(true);
    try {
      const data = await apiFetch("/admin/users/teachers");
      setTeachers(data || []);
      setError("");
    } catch (err) {
      console.error("❌ Lỗi tải danh sách giảng viên:", err);
      setError("Không thể tải danh sách giảng viên.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    console.log("🧾 Current token:", localStorage.getItem("token"));
    fetchTeachers();
  }, []);

  // Xử lý input
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  // Thêm hoặc cập nhật giảng viên
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const isEdit = Boolean(editingTeacher);
      const method = isEdit ? "PUT" : "POST";
      const url = isEdit
        ? `/admin/user/${editingTeacher.id}`
        : "/admin/add/teacher";

      // Chuẩn JSON cho backend
      const body = {
        name: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        birthday: formData.birthday,
        password: formData.password,
        avatar: formData.avatarFile ? formData.avatarFile.name : null,
      };

      await apiFetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      alert(isEdit ? "✅ Cập nhật thành công!" : "✅ Thêm mới thành công!");
      setShowForm(false);
      setEditingTeacher(null);
      fetchTeachers();
    } catch (err) {
      alert("❌ " + err.message);
    }
  };

  // Xóa giảng viên
  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa giảng viên này không?")) return;
    try {
      await apiFetch(`/admin/user/${id}`, { method: "DELETE" });
      alert("✅ Đã xóa thành công!");
      fetchTeachers();
    } catch (err) {
      alert("❌ " + err.message);
    }
  };

  // Mở form thêm/sửa
  const openForm = (teacher = null) => {
    if (teacher) {
      setEditingTeacher(teacher);
      setFormData({
        fullName: teacher.name || "",
        email: teacher.email || "",
        phone: teacher.phone || "",
        birthday: teacher.birthday || "",
        password: "",
        avatarFile: null,
      });
    } else {
      setEditingTeacher(null);
      setFormData({
        fullName: "",
        email: "",
        phone: "",
        birthday: "",
        password: "",
        avatarFile: null,
      });
    }
    setShowForm(true);
  };

  if (loading) return <p>Đang tải dữ liệu...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;

  return (
    <div className="teachers-page">
      <h2>Quản lý Giảng viên</h2>

      <button className="btn btn-primary" onClick={() => openForm()}>
        ➕ Thêm mới
      </button>

      {showForm && (
        <div className="alert-form-overlay">
          <div className="alert-form">
            <h3>
              {editingTeacher ? "Chỉnh sửa giảng viên" : "Thêm giảng viên"}
            </h3>
            <form onSubmit={handleSubmit}>
              <input
                type="text"
                name="fullName"
                placeholder="Họ tên"
                value={formData.fullName}
                onChange={handleChange}
                required
              />
              <input
                type="email"
                name="email"
                placeholder="Email"
                value={formData.email}
                onChange={handleChange}
                required
              />
              <input
                type="text"
                name="phone"
                placeholder="Số điện thoại"
                value={formData.phone}
                onChange={handleChange}
              />
              <input
                type="date"
                name="birthday"
                value={formData.birthday}
                onChange={handleChange}
              />
              {!editingTeacher && (
                <input
                  type="password"
                  name="password"
                  placeholder="Mật khẩu"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              )}
              <input
                type="file"
                name="avatarFile"
                accept="image/*"
                onChange={handleChange}
              />

              <div className="form-buttons">
                <button type="submit" className="btn btn-success">
                  {editingTeacher ? "Cập nhật" : "Thêm mới"}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowForm(false)}
                >
                  Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <table className="teacher-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Họ tên</th>
            <th>Email</th>
            <th>Điện thoại</th>
            <th>Ngày sinh</th>
            <th>Ảnh</th>
            <th>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {teachers.map((t) => (
            <tr key={t.id}>
              <td>{t.id}</td>
              <td>{t.name}</td>
              <td>{t.email}</td>
              <td>{t.phone}</td>
              <td>{t.birthday}</td>
              <td>
                {t.avatar ? (
                  <img
                    src={`http://localhost:8080/uploads/${t.avatar}`}
                    alt="avatar"
                    width="50"
                    height="50"
                    style={{ borderRadius: "50%" }}
                  />
                ) : (
                  "—"
                )}
              </td>
              <td>
                <button className="btn btn-warning" onClick={() => openForm(t)}>
                  ✏️
                </button>
                <button
                  className="btn btn-danger"
                  onClick={() => handleDelete(t.id)}
                >
                  🗑️
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Teachers;
