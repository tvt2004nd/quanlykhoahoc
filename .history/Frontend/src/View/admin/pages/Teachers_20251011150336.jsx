import React, { useEffect, useState } from "react";
import { apiFetch } from "../../../utils/api"; // 👈 file helper tự động gắn token

export default function Teachers() {
  const [teachers, setTeachers] = useState([]);
  const [newTeacher, setNewTeacher] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    birthday: "",
    avatar: "",
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);

  // ===============================
  // 🔹 Lấy danh sách giảng viên
  // ===============================
  const fetchTeachers = async () => {
    try {
      const res = await apiFetch("/admin/users", { method: "GET" });
      if (!res.ok) throw new Error("Không thể lấy danh sách giảng viên!");

      const data = await res.json();
      setTeachers(data);
    } catch (error) {
      console.error("Lỗi khi lấy danh sách giảng viên:", error);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  // ===============================
  // 🔹 Xử lý upload ảnh
  // ===============================
  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const uploadAvatar = async () => {
    if (!avatarFile) return null;
    try {
      const formData = new FormData();
      formData.append("file", avatarFile);

      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:8080/api/uploads", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!res.ok) throw new Error("Upload ảnh thất bại!");

      const filePath = await res.text();
      return filePath; // đường dẫn ảnh trên server
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  // ===============================
  // 🔹 Xử lý thêm giảng viên
  // ===============================
  const handleAddTeacher = async (e) => {
    e.preventDefault();

    try {
      const avatarPath = await uploadAvatar();
      const teacherData = { ...newTeacher, avatar: avatarPath };

      const res = await apiFetch("/admin/add/teacher", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(teacherData),
      });

      if (!res.ok) throw new Error("Thêm giảng viên thất bại!");

      alert("✅ Thêm giảng viên thành công!");
      setNewTeacher({
        name: "",
        email: "",
        password: "",
        phone: "",
        birthday: "",
        avatar: "",
      });
      setAvatarFile(null);
      setAvatarPreview(null);
      fetchTeachers();
    } catch (error) {
      console.error("Lỗi khi thêm giảng viên:", error);
      alert("❌ Lỗi khi thêm giảng viên!");
    }
  };

  // ===============================
  // 🔹 JSX Giao diện
  // ===============================
  return (
    <div className="teachers-page">
      <h2>👩‍🏫 Quản lý Giảng viên</h2>

      {/* Form thêm giảng viên */}
      <form className="add-teacher-form" onSubmit={handleAddTeacher}>
        <input
          type="text"
          placeholder="Họ tên"
          value={newTeacher.name}
          onChange={(e) =>
            setNewTeacher({ ...newTeacher, name: e.target.value })
          }
          required
        />
        <input
          type="email"
          placeholder="Email"
          value={newTeacher.email}
          onChange={(e) =>
            setNewTeacher({ ...newTeacher, email: e.target.value })
          }
          required
        />
        <input
          type="password"
          placeholder="Mật khẩu"
          value={newTeacher.password}
          onChange={(e) =>
            setNewTeacher({ ...newTeacher, password: e.target.value })
          }
          required
        />
        <input
          type="text"
          placeholder="Số điện thoại"
          value={newTeacher.phone}
          onChange={(e) =>
            setNewTeacher({ ...newTeacher, phone: e.target.value })
          }
        />
        <input
          type="date"
          value={newTeacher.birthday}
          onChange={(e) =>
            setNewTeacher({ ...newTeacher, birthday: e.target.value })
          }
        />

        <div className="upload-section">
          <label>Ảnh đại diện:</label>
          <input type="file" accept="image/*" onChange={handleAvatarChange} />
          {avatarPreview && (
            <img
              src={avatarPreview}
              alt="Preview"
              className="avatar-preview"
              width="80"
              height="80"
            />
          )}
        </div>

        <button type="submit" className="btn-add">
          ➕ Thêm Giảng viên
        </button>
      </form>

      {/* Danh sách giảng viên */}
      <table className="teacher-table">
        <thead>
          <tr>
            <th>Ảnh</th>
            <th>Tên</th>
            <th>Email</th>
            <th>SĐT</th>
            <th>Ngày sinh</th>
          </tr>
        </thead>
        <tbody>
          {teachers.map((t) => (
            <tr key={t.id}>
              <td>
                {t.avatar ? (
                  <img
                    src={`http://localhost:8080/${t.avatar}`}
                    alt=""
                    width="50"
                  />
                ) : (
                  "—"
                )}
              </td>
              <td>{t.name}</td>
              <td>{t.email}</td>
              <td>{t.phone}</td>
              <td>{t.birthday}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
