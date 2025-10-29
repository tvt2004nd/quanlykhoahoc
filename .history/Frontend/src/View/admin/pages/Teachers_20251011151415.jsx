import React, { useState, useEffect } from "react";
import { apiFetch } from "../../../utils/api"; // ✅ dùng api.js của bạn
import "./Teachers.css";

export default function Teachers() {
  const [teachers, setTeachers] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [birthday, setBirthday] = useState("");
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  // ===============================
  // 1️⃣ FETCH DANH SÁCH GIẢNG VIÊN
  // ===============================
  const fetchTeachers = async () => {
    try {
      setLoading(true);
      const res = await apiFetch("http://localhost:8080/admin/users", {
        method: "GET",
      });

      if (!res.ok) throw new Error("Không thể tải danh sách giảng viên!");
      const data = await res.json();
      setTeachers(data);
    } catch (err) {
      console.error("Lỗi khi lấy danh sách giảng viên:", err);
      alert("Không thể tải danh sách giảng viên!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  // ===============================
  // 2️⃣ XỬ LÝ UPLOAD ẢNH LÊN SERVER
  // ===============================
  const uploadAvatar = async (file) => {
    const formData = new FormData();
    formData.append("file", file);

    const res = await apiFetch("http://localhost:8080/api/uploads", {
      method: "POST",
      body: formData,
      headers: {}, // FormData => KHÔNG cần Content-Type
    });

    if (!res.ok) throw new Error("Tải ảnh thất bại!");
    return await res.text(); // backend trả về đường dẫn ảnh
  };

  // ===============================
  // 3️⃣ THÊM MỚI GIẢNG VIÊN
  // ===============================
  const handleAddTeacher = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      let avatarUrl = "";

      if (avatarFile) {
        avatarUrl = await uploadAvatar(avatarFile);
      }

      const newTeacher = {
        name,
        email,
        password,
        phone,
        birthday,
        avatar: avatarUrl,
      };

      const res = await apiFetch("http://localhost:8080/admin/add/teacher", {
        method: "POST",
        body: JSON.stringify(newTeacher),
      });

      if (!res.ok) throw new Error("Thêm giảng viên thất bại!");
      alert("✅ Thêm giảng viên thành công!");
      fetchTeachers();

      // Reset form
      setName("");
      setEmail("");
      setPassword("");
      setPhone("");
      setBirthday("");
      setAvatarFile(null);
      setAvatarPreview(null);
    } catch (err) {
      console.error("Lỗi khi thêm giảng viên:", err);
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ===============================
  // 4️⃣ XÓA GIẢNG VIÊN
  // ===============================
  const handleDeleteTeacher = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa giảng viên này?")) return;

    try {
      setLoading(true);
      const res = await apiFetch(
        `http://localhost:8080/admin/delete/teacher/${id}`,
        {
          method: "DELETE",
        }
      );

      if (!res.ok) throw new Error("Xóa giảng viên thất bại!");
      alert("🗑️ Xóa thành công!");
      fetchTeachers();
    } catch (err) {
      console.error("Lỗi khi xóa giảng viên:", err);
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ===============================
  // 5️⃣ XỬ LÝ CHỌN FILE ẢNH
  // ===============================
  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  // ===============================
  // 6️⃣ JSX GIAO DIỆN
  // ===============================
  return (
    <div className="teachers-page">
      <h2>👩‍🏫 Quản lý Giảng viên</h2>

      <form className="teacher-form" onSubmit={handleAddTeacher}>
        <div className="form-row">
          <input
            type="text"
            placeholder="Họ và tên"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-row">
          <input
            type="password"
            placeholder="Mật khẩu"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <input
            type="tel"
            placeholder="Số điện thoại"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>

        <div className="form-row">
          <input
            type="date"
            value={birthday}
            onChange={(e) => setBirthday(e.target.value)}
          />
          <input type="file" accept="image/*" onChange={handleAvatarChange} />
        </div>

        {avatarPreview && (
          <div className="avatar-preview">
            <img src={avatarPreview} alt="Preview" />
          </div>
        )}

        <button type="submit" disabled={loading}>
          {loading ? "Đang xử lý..." : "➕ Thêm Giảng viên"}
        </button>
      </form>

      <hr />

      <h3>Danh sách Giảng viên</h3>
      {loading ? (
        <p>Đang tải...</p>
      ) : teachers.length === 0 ? (
        <p>Chưa có giảng viên nào.</p>
      ) : (
        <table className="teacher-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Ảnh</th>
              <th>Họ tên</th>
              <th>Email</th>
              <th>SĐT</th>
              <th>Ngày sinh</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {teachers.map((t) => (
              <tr key={t.id}>
                <td>{t.id}</td>
                <td>
                  {t.avatar ? (
                    <img
                      src={`http://localhost:8080/${t.avatar}`}
                      alt="avatar"
                      className="teacher-avatar"
                    />
                  ) : (
                    "—"
                  )}
                </td>
                <td>{t.name}</td>
                <td>{t.email}</td>
                <td>{t.phone}</td>
                <td>{t.birthday}</td>
                <td>
                  <button
                    className="delete-btn"
                    onClick={() => handleDeleteTeacher(t.id)}
                  >
                    ❌ Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
