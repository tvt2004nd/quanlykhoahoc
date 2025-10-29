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
    name: "", // Đổi từ fullName thành name để khớp với backend
    email: "",
    phone: "",
    birthday: "",
    password: "",
    introduce: "", // Thêm trường introduce
    avatarFile: null,
  });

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
      // Backend của bạn dùng POST cho cả add và update, nhưng URL khác nhau
      const method = "POST"; // Giữ POST theo controller hiện tại của bạn
      const url = isEdit
        ? `/admin/teachers/${editingTeacher.userId}` // Sửa URL cập nhật
        : "/admin/add/teacher"; // Sửa URL thêm mới

      const body = new FormData();
      // Đảm bảo các tên trường khớp với @RequestParam của Spring Boot
      body.append("name", formData.name); // Đổi fullName thành name
      body.append("email", formData.email);
      body.append("phone", formData.phone);
      body.append("birthday", formData.birthday);
      if (isEdit) {
        body.append("introduce", formData.introduce); // Thêm introduce khi cập nhật
      } else {
        body.append("password", formData.password); // Password chỉ khi thêm mới
      }

      if (formData.avatarFile) {
        body.append("avatarFile", formData.avatarFile);
      }

      await apiFetch(url, { method, body });
      alert(isEdit ? "✅ Cập nhật thành công!" : "✅ Thêm mới thành công!");
      setShowForm(false);
      setEditingTeacher(null);
      fetchTeachers();
    } catch (err) {
      alert("❌ " + err.message);
    }
  };

  const handleDelete = async (userId) => {
    // User ID thay vì teacher ID
    if (!window.confirm("Bạn có chắc muốn xóa giảng viên này không?")) return;
    try {
      await apiFetch(`/admin/user/${userId}`, { method: "DELETE" }); // Sửa URL xóa
      alert("✅ Đã xóa thành công!");
      fetchTeachers();
    } catch (err) {
      alert("❌ " + err.message);
    }
  };

  const openForm = (teacher = null) => {
    if (teacher) {
      setEditingTeacher(teacher);
      setFormData({
        name: teacher.name || "", // Đổi fullName thành name
        email: teacher.email || "",
        phone: teacher.phone || "",
        // Đảm bảo birthday có định dạng YYYY-MM-DD
        birthday: teacher.birthday
          ? new Date(teacher.birthday).toISOString().split("T")[0]
          : "",
        password: "", // Không hiển thị mật khẩu khi sửa
        introduce: teacher.introduce || "", // Hiển thị introduce khi sửa
        avatarFile: null,
      });
    } else {
      setEditingTeacher(null);
      setFormData({
        name: "",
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
              <input
                type="text"
                name="name" // Đổi từ fullName thành name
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
              {editingTeacher && (
                <textarea
                  name="introduce"
                  placeholder="Giới thiệu"
                  value={formData.introduce}
                  onChange={handleChange}
                  rows="4"
                />
              )}
              {!editingTeacher && ( // Mật khẩu chỉ hiển thị khi thêm mới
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
            <th>ID (User)</th> {/* Đổi từ ID thành ID (User) */}
            <th>Họ tên</th>
            <th>Email</th>
            <th>Điện thoại</th>
            <th>Ngày sinh</th>
            <th>Ảnh</th>
            <th>Giới thiệu</th> {/* Thêm cột giới thiệu */}
            <th>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {teachers.map((t) => (
            <tr key={t.id}>
              <td>{t.id}</td>
              <td>{t.name}</td> {/* Đổi từ fullName thành name */}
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
              <td>{t.teacherDetails ? t.teacherDetails.introduce : "—"}</td>{" "}
              {/* Hiển thị introduce */}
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

// apiFetch không cần sửa, nó đã đủ linh hoạt
export const apiFetch = async (url, options = {}) => {
  const token = localStorage.getItem("token");
  const isFormData = options.body instanceof FormData;

  const response = await fetch(`http://localhost:8080${url}`, {
    ...options,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    credentials: "include",
  });

  if (!response.ok) {
    let errorMsg = `HTTP Error: ${response.status}`;
    try {
      const data = await response.json();
      if (data.message) errorMsg = data.message;
    } catch {
      // ignore parse error
    }
    console.error("❌ API Fetch Error:", errorMsg);
    throw new Error(errorMsg);
  }

  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    return response.json();
  } else {
    return {};
  }
};
