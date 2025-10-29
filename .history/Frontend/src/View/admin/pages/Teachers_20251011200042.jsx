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
    name: "",
    email: "",
    phone: "",
    birthday: "",
    password: "",
    avatarFile: null,
    introduce: "",
  });

  // ========================
  // Lấy danh sách giảng viên 1 lần khi mount
  // ========================
  useEffect(() => {
    let isMounted = true;
    const fetchTeachers = async () => {
      setLoading(true);
      try {
        const data = await apiFetch("/admin/users/teachers");
        if (!isMounted) return;
        const mapped = data.map((t) => ({
          ...t,
          teacherId: t.teacher?.id ?? null,
        }));
        setTeachers(mapped);
        setError("");
      } catch (err) {
        console.error("❌ Lỗi tải danh sách giảng viên:", err);
        if (isMounted) setError("Không thể tải danh sách giảng viên.");
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchTeachers();
    return () => {
      isMounted = false;
    };
  }, []);

  // ========================
  // Xử lý input form
  // ========================
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  // ========================
  // Thêm hoặc sửa giảng viên
  // ========================
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const isEdit = Boolean(editingTeacher?.teacherId);
      let url = "/admin/add/teacher";
      let method = "POST";

      if (isEdit) {
        const id = editingTeacher.teacherId;
        if (!id) throw new Error("Không tìm thấy teacherId để cập nhật");
        url = `/admin/teachers/${id}`;
        method = "POST";
      }

      const body = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== null && value !== "") {
          body.append(key, value);
        }
      });

      await apiFetch(url, { method, body });

      alert(isEdit ? "✅ Cập nhật thành công!" : "✅ Thêm mới thành công!");
      setShowForm(false);
      setEditingTeacher(null);
      setFormData({
        name: "",
        email: "",
        phone: "",
        birthday: "",
        password: "",
        avatarFile: null,
        introduce: "",
      });

      // Load lại danh sách sau submit
      const data = await apiFetch("/admin/users/teachers");
      const mapped = data.map((t) => ({
        ...t,
        teacherId: t.teacher?.id ?? null,
      }));
      setTeachers(mapped);
    } catch (err) {
      console.error(err);
      alert("❌ " + err.message);
    }
  };

  // ========================
  // Xóa giảng viên
  // ========================
  const handleDelete = async (teacher) => {
    const id = teacher.id;
    if (!id) return alert("Không tìm thấy id để xóa");
    if (!window.confirm("Bạn có chắc muốn xóa giảng viên này không?")) return;
    try {
      await apiFetch(`/admin/user/${id}`, { method: "DELETE" });
      alert("✅ Đã xóa thành công!");
      setTeachers((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      console.error(err);
      alert("❌ " + err.message);
    }
  };

  // ========================
  // Mở form thêm/sửa
  // ========================
  const openForm = (teacher = null) => {
    if (teacher) {
      setEditingTeacher(teacher);
      setFormData({
        name: teacher.name || "",
        email: teacher.email || "",
        phone: teacher.phone || "",
        birthday: teacher.birthday ? teacher.birthday.slice(0, 10) : "",
        password: "",
        avatarFile: null,
        introduce: teacher.introduce || "",
      });
    } else {
      setEditingTeacher(null);
      setFormData({
        name: "",
        email: "",
        phone: "",
        birthday: "",
        password: "",
        avatarFile: null,
        introduce: "",
      });
    }
    setShowForm(true);
  };

  // ========================
  // Render
  // ========================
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
                name="name"
                placeholder="Họ tên"
                value={formData.name}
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
              <textarea
                name="introduce"
                placeholder="Giới thiệu"
                value={formData.introduce}
                onChange={handleChange}
              />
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
            <th>Họ tên</th>
            <th>Email</th>
            <th>Điện thoại</th>
            <th>Ngày sinh</th>
            <th>Ảnh</th>
            <th>Giới thiệu</th>
            <th>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {teachers.map((t, index) => (
            <tr key={t.id ?? index}>
              <td>{t.name}</td>
              <td>{t.email}</td>
              <td>{t.phone}</td>
              <td>{t.birthday ? t.birthday.slice(0, 10) : "—"}</td>
              <td>
                {t.avatar ? (
                  <img
                    src={`http://localhost:8080/uploads/${t.avatar}`}
                    alt="avatar"
                    width="50"
                    height="50"
                    style={{ borderRadius: "50%" }}
                    onError={(e) => {
                      e.target.src = "/default-avatar.png";
                    }}
                  />
                ) : (
                  "—"
                )}
              </td>
              <td>{t.introduce || "—"}</td>
              <td>
                <button className="btn btn-warning" onClick={() => openForm(t)}>
                  ✏️
                </button>
                <button
                  className="btn btn-danger"
                  onClick={() => handleDelete(t)}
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
