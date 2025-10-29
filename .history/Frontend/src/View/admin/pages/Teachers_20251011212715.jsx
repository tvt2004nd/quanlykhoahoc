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
    introduce: "",
  });

  const fetchTeachers = async () => {
    setLoading(true);
    try {
      const data = await apiFetch("/admin/users/teachers");
      const teachersWithIntroduce = data.map((user) => ({
        ...user,
        introduce: user.teacherDetails ? user.teacherDetails.introduce : "",
      }));
      setTeachers(teachersWithIntroduce || []);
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

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const isEdit = Boolean(editingTeacher);
      const method = "POST";
      const url = isEdit
        ? `/admin/teachers/${editingTeacher.id}`
        : "/admin/add/teacher";

      const body = new FormData();
      body.append("name", formData.fullName);
      body.append("email", formData.email);
      body.append("phone", formData.phone);
      body.append("birthday", formData.birthday);

      if (!isEdit) {
        body.append("password", formData.password);
      } else {
        body.append("introduce", formData.introduce);
      }

      if (formData.avatarFile) {
        body.append("avatarFile", formData.avatarFile);
      }

      await apiFetch(url, { method, body });
      alert(isEdit ? "✅ Cập nhật thành công!" : "✅ Thêm mới thành công!");
      setShowForm(false);
      setEditingTeacher(null); // Clear editing teacher state
      fetchTeachers();
    } catch (err) {
      alert("❌ " + err.message);
    }
  };

  const handleDelete = async (userId) => {
    if (!window.confirm("Bạn có chắc muốn xóa giảng viên này không?")) return;
    try {
      await apiFetch(`/admin/user/${userId}`, { method: "DELETE" });
      alert("✅ Đã xóa thành công!");
      fetchTeachers();
    } catch (err) {
      alert("❌ " + err.message);
    }
  };

  // Mở form thêm/sửa
  const openForm = (teacher = null) => {
    if (teacher) {
      // Khi chỉnh sửa
      setEditingTeacher(teacher);
      setFormData({
        fullName: teacher.name || "",
        email: teacher.email || "",
        phone: teacher.phone || "",
        birthday: teacher.birthday
          ? new Date(teacher.birthday).toISOString().split("T")[0]
          : "",
        password: "", // Luôn để trống mật khẩu khi sửa
        introduce: teacher.introduce || "",
        avatarFile: null, // Reset file avatar để người dùng chọn lại nếu muốn
      });
    } else {
      // Khi thêm mới (form trắng)
      setEditingTeacher(null);
      setFormData({
        fullName: "",
        email: "",
        phone: "",
        birthday: "",
        password: "",
        introduce: "",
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
              <div className="form-group">
                <label htmlFor="fullName">Họ tên:</label>
                <input
                  type="text"
                  name="fullName"
                  id="fullName"
                  placeholder="Nhập họ tên đầy đủ"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  autoComplete="off" {/* Thêm autoComplete="off" */}
                />
              </div>
              <div className="form-group">
                <label htmlFor="email">Email:</label>
                <input
                  type="email"
                  name="email"
                  id="email"
                  placeholder="Nhập địa chỉ email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  autoComplete="off" {/* Thêm autoComplete="off" */}
                />
              </div>
              <div className="form-group">
                <label htmlFor="phone">Số điện thoại:</label>
                <input
                  type="text"
                  name="phone"
                  id="phone"
                  placeholder="Nhập số điện thoại"
                  value={formData.phone}
                  onChange={handleChange}
                  autoComplete="off" {/* Thêm autoComplete="off" */}
                />
              </div>
              <div className="form-group">
                <label htmlFor="birthday">Ngày sinh:</label>
                <input
                  type="date"
                  name="birthday"
                  id="birthday"
                  value={formData.birthday}
                  onChange={handleChange}
                  placeholder="dd/mm/yyyy" {/* Placeholder cho ngày sinh */}
                  autoComplete="off" {/* Thêm autoComplete="off" */}
                />
              </div>

              {editingTeacher && (
                <div className="form-group">
                  <label htmlFor="introduce">Giới thiệu:</label>
                  <textarea
                    name="introduce"
                    id="introduce"
                    placeholder="Giới thiệu đôi nét về giảng viên"
                    value={formData.introduce}
                    onChange={handleChange}
                    rows="4"
                    autoComplete="off" {/* Thêm autoComplete="off" */}
                  ></textarea>
                </div>
              )}

              {!editingTeacher && (
                <div className="form-group">
                  <label htmlFor="password">Mật khẩu:</label>
                  <input
                    type="password"
                    name="password"
                    id="password"
                    placeholder="Nhập mật khẩu"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    autoComplete="new-password" {/* Sử dụng new-password cho trường mật khẩu mới */}
                  />
                </div>
              )}
              <div className="form-group">
                <label htmlFor="avatarFile">Ảnh đại diện:</label>
                <input
                  type="file"
                  name="avatarFile"
                  id="avatarFile"
                  accept="image/*"
                  onChange={handleChange}
                />
              </div>

              <div className="form-buttons">
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                  Hủy
                </button>
                <button type="submit" className="btn btn-success">
                  {editingTeacher ? "Cập nhật" : "Thêm mới"}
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
                    className="teacher-avatar"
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