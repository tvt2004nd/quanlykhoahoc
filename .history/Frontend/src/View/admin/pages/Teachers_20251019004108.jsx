import React, { useEffect, useState } from "react";
import { apiFetch } from "../../../utils/api.js";
import { FaSearch } from "react-icons/fa";
import "./Teachers.css";

const formatDateForInput = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "";
  return date.toISOString().split("T")[0];
};

const formatDisplayDate = (dateString) => {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "N/A";
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};

function Teachers() {
  const [teachers, setTeachers] = useState([]);
  const [filteredTeachers, setFilteredTeachers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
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
  const [avatarPreview, setAvatarPreview] = useState("");

  const fetchTeachers = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch("/admin/users/teachers");
      const teachersWithIntroduce = data.map((user) => ({
        ...user,
        introduce: user.teacherDetails ? user.teacherDetails.introduce : "",
      }));
      setTeachers(teachersWithIntroduce || []);
      setFilteredTeachers(teachersWithIntroduce || []);
    } catch (err) {
      console.error("❌ Lỗi tải danh sách giảng viên:", err);
      setError("Không thể tải danh sách giảng viên. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  // 🟣 Xử lý tìm kiếm
  useEffect(() => {
    const lowerSearch = searchTerm.toLowerCase();
    const filtered = teachers.filter(
      (t) =>
        t.name?.toLowerCase().includes(lowerSearch) ||
        t.email?.toLowerCase().includes(lowerSearch) ||
        t.phone?.toLowerCase().includes(lowerSearch)
    );
    setFilteredTeachers(filtered);
  }, [searchTerm, teachers]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));

    if (name === "avatarFile" && files && files[0]) {
      setAvatarPreview(URL.createObjectURL(files[0]));
    } else if (name === "avatarFile" && !files[0]) {
      setAvatarPreview(
        editingTeacher && editingTeacher.avatar
          ? `http://localhost:8080/uploads/${editingTeacher.avatar}`
          : ""
      );
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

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
        if (!formData.password) {
          throw new Error("Mật khẩu không được để trống khi thêm mới!");
        }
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
      setEditingTeacher(null);
      setAvatarPreview("");
      fetchTeachers();
    } catch (err) {
      console.error("❌ Lỗi khi gửi form:", err);
      alert("❌ Lỗi: " + (err.message || "Không thể thực hiện thao tác."));
      setError(err.message || "Lỗi khi xử lý form.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (userId) => {
    if (!window.confirm("Bạn có chắc muốn xóa giảng viên này không?")) return;
    setLoading(true);
    try {
      await apiFetch(`/admin/user/${userId}`, { method: "DELETE" });
      alert("✅ Đã xóa thành công!");
      fetchTeachers();
    } catch (err) {
      console.error("❌ Lỗi khi xóa giảng viên:", err);
      alert("❌ Lỗi: " + (err.message || "Không thể xóa giảng viên."));
    } finally {
      setLoading(false);
    }
  };

  const openForm = (teacher = null) => {
    if (teacher) {
      setEditingTeacher(teacher);
      setFormData({
        fullName: teacher.name || "",
        email: teacher.email || "",
        phone: teacher.phone || "",
        birthday: formatDateForInput(teacher.birthday),
        password: "",
        introduce: teacher.introduce || "",
        avatarFile: null,
      });
      setAvatarPreview(
        teacher.avatar ? `http://localhost:8080/uploads/${teacher.avatar}` : ""
      );
    } else {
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
      setAvatarPreview("");
    }
    setShowForm(true);
  };

  if (loading && !showForm)
    return <p className="admin-teachers-page">Đang tải dữ liệu...</p>;
  if (error && !showForm)
    return (
      <p className="admin-teachers-page" style={{ color: "red" }}>
        {error}
      </p>
    );

  return (
    <div className="admin-teachers-page">
      <h2>Quản lý Giảng viên</h2>

      {/* 🔍 Thanh tìm kiếm */}
      <div className="admin-search-bar">
        <FaSearch className="admin-search-icon" />
        <input
          type="text"
          placeholder="Tìm kiếm theo tên, email hoặc số điện thoại..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <button
        className="admin-btn admin-btn-primary"
        onClick={() => openForm()}
      >
        ➕ Thêm mới
      </button>

      {/* Form thêm/sửa */}
      {showForm && (
        <div className="admin-alert-form-overlay">
          <div className="admin-alert-form">
            <h3>
              {editingTeacher ? "Chỉnh sửa giảng viên" : "Thêm giảng viên"}
            </h3>
            <form onSubmit={handleSubmit}>
              {/* Các input như cũ */}
              <div className="admin-form-group">
                <label>Họ tên:</label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="admin-form-group">
                <label>Email:</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="admin-form-group">
                <label>Điện thoại:</label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>
              <div className="admin-form-group">
                <label>Ngày sinh:</label>
                <input
                  type="date"
                  name="birthday"
                  value={formData.birthday}
                  onChange={handleChange}
                />
              </div>
              {!editingTeacher && (
                <div className="admin-form-group">
                  <label>Mật khẩu:</label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                </div>
              )}
              <div className="admin-form-group">
                <label>Ảnh đại diện:</label>
                <input
                  type="file"
                  name="avatarFile"
                  accept="image/*"
                  onChange={handleChange}
                />
                {avatarPreview && (
                  <img
                    src={avatarPreview}
                    alt="preview"
                    className="admin-avatar-preview"
                  />
                )}
              </div>
              <div className="admin-form-buttons">
                <button
                  type="button"
                  className="admin-btn admin-btn-secondary"
                  onClick={() => {
                    setShowForm(false);
                    setEditingTeacher(null);
                  }}
                >
                  Hủy
                </button>
                <button type="submit" className="admin-btn admin-btn-success">
                  {editingTeacher ? "Cập nhật" : "Thêm mới"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bảng giảng viên */}
      <table className="admin-teacher-table">
        <thead>
          <tr>
            <th>Họ tên</th>
            <th>Email</th>
            <th>Điện thoại</th>
            <th>Ngày sinh</th>
            <th>Ảnh</th>
            <th>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {filteredTeachers.map((t) => (
            <tr key={t.id}>
              <td>{t.name}</td>
              <td>{t.email}</td>
              <td>{t.phone}</td>
              <td>{formatDisplayDate(t.birthday)}</td>
              <td>
                {t.avatar ? (
                  <img
                    src={`http://localhost:8080/uploads/${t.avatar}`}
                    alt="avatar"
                    className="admin-teacher-avatar"
                  />
                ) : (
                  "—"
                )}
              </td>
              <td>
                <button
                  className="admin-btn admin-btn-warning"
                  onClick={() => openForm(t)}
                >
                  ✏️ Sửa
                </button>
                <button
                  className="admin-btn admin-btn-danger"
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
