import React, { useEffect, useState } from "react";
import { apiFetch } from "../../../utils/api.js";
import "./Teachers.css"; // Nếu có css riêng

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

  // ==========================
  // 1️⃣ Lấy danh sách giảng viên
  // ==========================
  const fetchTeachers = async () => {
    setLoading(true);
    try {
      const res = await apiFetch("/admin/users/teachers");
      if (!res.ok) throw new Error("Không thể tải danh sách giảng viên.");
      const data = await res.json();
      setTeachers(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  // ==========================
  // 2️⃣ Xử lý input thay đổi
  // ==========================
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  // ==========================
  // 3️⃣ Thêm mới hoặc cập nhật giảng viên
  // ==========================
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const isEdit = Boolean(editingTeacher);
      const method = isEdit ? "PUT" : "POST";
      const url = isEdit ? `/admin/users/${editingTeacher.id}` : "/admin/users";

      const body = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== null && value !== "") body.append(key, value);
      });

      const res = await apiFetch(url, { method, body });
      if (!res.ok)
        throw new Error(isEdit ? "Cập nhật thất bại" : "Thêm mới thất bại");

      alert(
        isEdit
          ? "Cập nhật giảng viên thành công!"
          : "Thêm giảng viên thành công!"
      );
      setShowForm(false);
      setEditingTeacher(null);
      setFormData({
        fullName: "",
        email: "",
        phone: "",
        birthday: "",
        password: "",
        avatarFile: null,
      });
      fetchTeachers();
    } catch (err) {
      alert("Lỗi: " + err.message);
    }
  };

  // ==========================
  // 4️⃣ Xóa giảng viên
  // ==========================
  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa giảng viên này không?")) return;
    try {
      const res = await apiFetch(`/admin/users/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Không thể xóa giảng viên");
      alert("Đã xóa thành công!");
      fetchTeachers();
    } catch (err) {
      alert("Lỗi: " + err.message);
    }
  };

  // ==========================
  // 5️⃣ Hiển thị form trong alert modal
  // ==========================
  const openForm = (teacher = null) => {
    if (teacher) {
      setEditingTeacher(teacher);
      setFormData({
        fullName: teacher.fullName || "",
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

  // ==========================
  // 6️⃣ Giao diện chính
  // ==========================
  if (loading) return <p>Đang tải dữ liệu...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;

  return (
    <div className="teachers-page">
      <h2>Quản lý Giảng viên</h2>

      <button className="btn btn-primary" onClick={() => openForm()}>
        ➕ Thêm mới
      </button>

      {/* ======================= */}
      {/* POPUP FORM */}
      {/* ======================= */}
      {showForm && (
        <div className="alert-form-overlay">
          <div className="alert-form">
            <h3>
              {editingTeacher ? "Chỉnh sửa giảng viên" : "Thêm mới giảng viên"}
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

      {/* ======================= */}
      {/* DANH SÁCH GIẢNG VIÊN */}
      {/* ======================= */}
      <table className="teacher-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Họ tên</th>
            <th>Email</th>
            <th>Điện thoại</th>
            <th>Ngày sinh</th>
            <th>Ảnh đại diện</th>
            <th>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {teachers.map((t) => (
            <tr key={t.id}>
              <td>{t.id}</td>
              <td>{t.fullName}</td>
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
                  ✏️ Sửa
                </button>
                <button
                  className="btn btn-danger"
                  onClick={() => handleDelete(t.id)}
                >
                  🗑️ Xóa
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
