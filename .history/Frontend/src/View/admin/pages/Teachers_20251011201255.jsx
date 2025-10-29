import React, { useEffect, useState } from "react";
import { apiFetch } from "../../../utils/api.js"; // Giữ nguyên import này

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
    introduce: "", // Thêm trường introduce
  });

  // Lấy danh sách giảng viên
  const fetchTeachers = async () => {
    setLoading(true);
    try {
      const data = await apiFetch("/admin/users/teachers"); // SỬ DỤNG apiFetch ĐƯỢC IMPORT
      const teachersWithIntroduce = data.map((user) => ({
        ...user,
        // Giả sử backend trả về field "introduce" trong object user (nếu bạn dùng DTO như đã thảo luận)
        // hoặc từ user.teacherDetails.introduce nếu bạn có @OneToOne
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
      const method = "POST"; // Cả hai đều dùng POST trong backend của bạn
      const url = isEdit
        ? `/admin/teachers/${editingTeacher.id}` // Backend dùng userId cho update
        : "/admin/add/teacher";

      const body = new FormData();
      body.append("name", formData.fullName); // Đổi fullName thành name để khớp với backend
      body.append("email", formData.email);
      body.append("phone", formData.phone);
      body.append("birthday", formData.birthday);

      if (!isEdit) {
        // Mật khẩu chỉ gửi khi thêm mới
        body.append("password", formData.password);
      } else {
        // Introduce chỉ gửi khi cập nhật
        body.append("introduce", formData.introduce);
      }

      if (formData.avatarFile) {
        body.append("avatarFile", formData.avatarFile);
      }

      await apiFetch(url, { method, body }); // SỬ DỤNG apiFetch ĐƯỢC IMPORT
      alert(isEdit ? "✅ Cập nhật thành công!" : "✅ Thêm mới thành công!");
      setShowForm(false);
      setEditingTeacher(null);
      fetchTeachers();
    } catch (err) {
      alert("❌ " + err.message);
    }
  };

  // Xóa giảng viên
  const handleDelete = async (userId) => {
    // Tham số là userId
    if (!window.confirm("Bạn có chắc muốn xóa giảng viên này không?")) return;
    try {
      await apiFetch(`/admin/user/${userId}`, { method: "DELETE" }); // SỬ DỤNG apiFetch ĐƯỢC IMPORT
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
        fullName: teacher.name || "", // Backend trả về `name`, frontend dùng `fullName`
        email: teacher.email || "",
        phone: teacher.phone || "",
        // Đảm bảo định dạng YYYY-MM-DD cho input type="date"
        birthday: teacher.birthday
          ? new Date(teacher.birthday).toISOString().split("T")[0]
          : "",
        password: "", // Không hiển thị mật khẩu khi sửa
        introduce: teacher.introduce || "", // Load introduce vào form khi sửa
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
        introduce: "", // Reset introduce khi thêm mới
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
              {/* Trường introduce chỉ hiển thị khi sửa */}
              {editingTeacher && (
                <textarea
                  name="introduce"
                  placeholder="Giới thiệu về giảng viên"
                  value={formData.introduce}
                  onChange={handleChange}
                  rows="3"
                ></textarea>
              )}
              {/* Mật khẩu chỉ hiển thị khi thêm mới */}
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
            <th>Giới thiệu</th>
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
              <td>{t.introduce || "—"}</td>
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

// Đây là định nghĩa apiFetch trùng lặp gây lỗi.
// Nếu bạn muốn giữ nó trong file này nhưng không sử dụng, bạn có thể đổi tên.
// Tuy nhiên, nếu bạn muốn sử dụng `apiFetch` từ ../../../utils/api.js, thì hãy xóa đoạn này.
// Để hết lỗi parsing mà vẫn giữ định nghĩa trong file, ta đổi tên nó thành `localApiFetch`
export const localApiFetch = async (url, options = {}) => {
  // ĐÃ ĐỔI TÊN THÀNH localApiFetch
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
