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
  // Lấy danh sách giảng viên (chỉ chạy 1 lần khi mount)
  // ========================
  useEffect(() => {
    const fetchTeachers = async () => {
      setLoading(true);
      try {
        const data = await apiFetch("/admin/users/teachers");
        const mapped = data.map((t) => ({
          ...t,
          teacherId: t.teacher?.id ?? null,
          introduce: t.teacher?.introduce ?? "", // Đảm bảo introduce luôn có giá trị
        }));
        setTeachers(mapped);
        setError("");
      } catch (err) {
        setError("Không thể tải danh sách giảng viên.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchTeachers();
  }, []); // [] đảm bảo chỉ chạy một lần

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
      let method = "POST"; // Luôn là POST cho cả thêm mới và cập nhật trong ví dụ này (nếu API server cho phép)

      if (isEdit) {
        const id = editingTeacher.teacherId;
        if (!id) throw new Error("Không tìm thấy teacherId để cập nhật");
        url = `/admin/teachers/${id}`;
        // Nếu API server của bạn hỗ trợ PATCH/PUT cho cập nhật, hãy dùng nó.
        // method = "PUT"; // hoặc "PATCH"
      }

      const body = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        // Chỉ thêm password khi thêm mới hoặc khi người dùng nhập password mới
        if (key === "password" && isEdit && !value) {
          return; // Không gửi password nếu đang sửa và người dùng không nhập gì
        }
        if (value !== null && value !== "") body.append(key, value);
      });

      const result = await apiFetch(url, { method, body }); // apiFetch nên trả về dữ liệu đã thêm/sửa

      if (isEdit) {
        alert("✅ Cập nhật thành công!");
        // Cập nhật giảng viên trong state
        setTeachers((prev) =>
          prev.map((t) =>
            t.teacherId === editingTeacher.teacherId
              ? {
                  ...t,
                  ...result.user, // Giả sử result.user chứa dữ liệu user đã cập nhật
                  teacherId: result.teacher?.id ?? null,
                  introduce: result.teacher?.introduce ?? "",
                }
              : t
          )
        );
      } else {
        alert("✅ Thêm mới thành công!");
        // Thêm giảng viên mới vào state
        setTeachers((prev) => [
          ...prev,
          {
            ...result.user, // Giả sử result.user chứa dữ liệu user mới
            teacherId: result.teacher?.id ?? null,
            introduce: result.teacher?.introduce ?? "",
          },
        ]);
      }

      // Đặt lại form và đóng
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
    } catch (err) {
      console.error("Lỗi khi gửi form:", err);
      alert("❌ " + (err.message || "Đã xảy ra lỗi."));
    }
  };

  // ========================
  // Xóa giảng viên
  // ========================
  const handleDelete = async (teacher) => {
    const id = teacher.id; // Đây là id của user, không phải teacherId
    if (!id) return alert("Không tìm thấy id người dùng để xóa");
    if (!window.confirm("Bạn có chắc muốn xóa giảng viên này không?")) return;
    try {
      await apiFetch(`/admin/user/${id}`, { method: "DELETE" });
      alert("✅ Đã xóa thành công!");
      setTeachers((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      console.error("Lỗi khi xóa:", err);
      alert("❌ " + (err.message || "Không thể xóa giảng viên."));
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
        password: "", // Không hiển thị mật khẩu hiện tại khi chỉnh sửa
        avatarFile: null, // Không điền avatarFile cũ vào form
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
              {/* Chỉ yêu cầu mật khẩu khi thêm mới, hoặc nếu người dùng muốn đổi mật khẩu khi sửa */}
              {!editingTeacher ? (
                <input
                  type="password"
                  name="password"
                  placeholder="Mật khẩu"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              ) : (
                <input
                  type="password"
                  name="password"
                  placeholder="Để trống nếu không đổi mật khẩu"
                  value={formData.password}
                  onChange={handleChange}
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
                      e.target.src = "/default-avatar.png"; // Ảnh mặc định nếu lỗi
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
