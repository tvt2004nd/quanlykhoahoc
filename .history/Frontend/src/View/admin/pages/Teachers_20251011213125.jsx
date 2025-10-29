import React, { useEffect, useState } from "react";
import { apiFetch } from "../../../utils/api.js";
import "./Teachers.css";

// Hàm tiện ích để định dạng ngày tháng sang YYYY-MM-DD (dùng cho input type="date")
const formatDateForInput = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) {
    console.warn("Invalid date string for input:", dateString);
    return "";
  }
  return date.toISOString().split("T")[0];
};

// Hàm tiện ích để định dạng ngày tháng sang DD-MM-YYYY (dùng để hiển thị trong bảng)
const formatDisplayDate = (dateString) => {
  if (!dateString) return "N/A"; // Hoặc có thể là ""
  const date = new Date(dateString);
  if (isNaN(date.getTime())) {
    console.warn("Invalid date string for display:", dateString);
    return "N/A";
  }
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0"); // Tháng trong JS là 0-11
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};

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
  const [avatarPreview, setAvatarPreview] = useState("");

  const fetchTeachers = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch("/admin/users/teachers");
      const teachersWithIntroduce = data.map((user) => ({
        ...user,
        introduce: user.teacherDetails ? user.teacherDetails.introduce : "",
        // Lưu ngày sinh ở định dạng gốc hoặc YYYY-MM-DD nếu cần xử lý thêm
        // Ở đây, chúng ta sẽ định dạng cho hiển thị sau
      }));
      setTeachers(teachersWithIntroduce || []);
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

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));

    if (name === "avatarFile" && files && files[0]) {
      setAvatarPreview(URL.createObjectURL(files[0]));
    } else if (name === "avatarFile" && !files[0]) {
      // Khi người dùng xóa file đã chọn, hiển thị lại avatar cũ nếu đang sửa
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

      const result = await apiFetch(url, { method, body });
      console.log("API Response:", result);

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
    setError("");
    try {
      await apiFetch(`/admin/user/${userId}`, { method: "DELETE" });
      alert("✅ Đã xóa thành công!");
      fetchTeachers();
    } catch (err) {
      console.error("❌ Lỗi khi xóa giảng viên:", err);
      alert("❌ Lỗi: " + (err.message || "Không thể xóa giảng viên."));
      setError(err.message || "Lỗi khi xóa giảng viên.");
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
    return <p className="teachers-page">Đang tải dữ liệu...</p>;
  if (error && !showForm)
    return (
      <p className="teachers-page" style={{ color: "red" }}>
        {error}
      </p>
    );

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
                  autoComplete="off"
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
                  autoComplete="off"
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
                  autoComplete="off"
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
                  autoComplete="off"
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
                    autoComplete="off"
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
                    autoComplete="new-password"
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
                {avatarPreview && (
                  <div style={{ marginTop: "10px", textAlign: "center" }}>
                    <img
                      src={avatarPreview}
                      alt="Xem trước ảnh"
                      style={{
                        maxWidth: "100px",
                        maxHeight: "100px",
                        borderRadius: "8px",
                        objectFit: "cover",
                        border: "1px solid #ddd",
                      }}
                    />
                  </div>
                )}
              </div>

              <div className="form-buttons">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setShowForm(false);
                    setEditingTeacher(null);
                    setAvatarPreview("");
                  }}
                  disabled={loading}
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="btn btn-success"
                  disabled={loading}
                >
                  {loading
                    ? "Đang xử lý..."
                    : editingTeacher
                    ? "Cập nhật"
                    : "Thêm mới"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <table className="teacher-table">
        <thead>
          <tr>
            {/* Đã bỏ cột ID */}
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
              {/* Đã bỏ cột ID */}
              <td>{t.name}</td>
              <td>{t.email}</td>
              <td>{t.phone}</td>
              <td>{formatDisplayDate(t.birthday)}</td>{" "}
              {/* Sử dụng hàm định dạng mới */}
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
