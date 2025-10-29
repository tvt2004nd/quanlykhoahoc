import React, { useState, useEffect } from "react";
import "./Teachers.css";

function Teachers() {
  const [teachers, setTeachers] = useState([]);
  const [showModal, setShowModal] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [birthday, setBirthday] = useState("");
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);

  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [error, setError] = useState("");

  // === Lấy danh sách giảng viên ===
  useEffect(() => {
    fetchTeachers();
  }, []);

  const fetchTeachers = async () => {
    try {
      const res = await fetch("http://localhost:8080/admin/users");
      if (!res.ok) throw new Error("Lỗi khi lấy danh sách giảng viên!");
      const data = await res.json();

      const filtered = data.filter(
        (t) =>
          t.roleName === "ROLE_TEACHER" ||
          (t.roles && t.roles.some((r) => r.name === "ROLE_TEACHER"))
      );

      setTeachers(filtered);
    } catch (err) {
      console.error(err);
      setError("Không thể tải danh sách giảng viên!");
    }
  };

  // === Reset form ===
  const resetForm = () => {
    setName("");
    setEmail("");
    setPassword("");
    setPhone("");
    setBirthday("");
    setAvatarFile(null);
    setAvatarPreview(null);
  };

  // === Mở form (modal) thêm giảng viên ===
  const openModal = () => {
    resetForm();
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
  };

  // === Thêm giảng viên ===
  const handleAddTeacher = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("email", email);
      formData.append("password", password);
      formData.append("phone", phone);
      formData.append("birthday", birthday);
      if (avatarFile) formData.append("avatar", avatarFile);

      const res = await fetch("http://localhost:8080/admin/add/teacher", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Thêm giảng viên thất bại!");
      alert("Tạo tài khoản giảng viên thành công!");
      await fetchTeachers();
      closeModal();
    } catch (err) {
      console.error(err);
      alert("Thêm giảng viên thất bại!");
    }
  };

  // === Xem chi tiết ===
  const handleViewDetail = (teacher) => {
    setSelectedTeacher(teacher);
  };

  // === Xóa giảng viên ===
  const handleDeleteTeacher = async (id) => {
    if (window.confirm("Bạn có chắc muốn xóa giảng viên này không?")) {
      try {
        const res = await fetch(`http://localhost:8080/admin/user/${id}`, {
          method: "DELETE",
        });
        if (!res.ok) throw new Error("Xóa thất bại!");
        alert("Xóa giảng viên thành công!");
        fetchTeachers();
      } catch (err) {
        console.error(err);
        alert("Xóa thất bại!");
      }
    }
  };

  // === Xử lý ảnh ===
  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setAvatarPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="teacher-admin-container">
      <h1>Quản lý giảng viên</h1>

      <button className="add-button" onClick={openModal}>
        ➕ Thêm giảng viên mới
      </button>

      <h2>Danh sách giảng viên</h2>
      {error && <p className="error">{error}</p>}

      <table className="teacher-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Avatar</th>
            <th>Tên</th>
            <th>Email</th>
            <th>Điện thoại</th>
            <th>Ngày sinh</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {teachers.length > 0 ? (
            teachers.map((t) => (
              <tr key={t.id}>
                <td>{t.id}</td>
                <td>
                  {t.avatar ? (
                    <img
                      src={
                        t.avatar.startsWith("http")
                          ? t.avatar
                          : `http://localhost:8080/uploads/${t.avatar}`
                      }
                      alt="avatar"
                      className="avatar-small"
                    />
                  ) : (
                    "—"
                  )}
                </td>
                <td>{t.name}</td>
                <td>{t.email}</td>
                <td>{t.phone || "—"}</td>
                <td>{t.birthday || "—"}</td>
                <td>
                  <button onClick={() => handleViewDetail(t)}>Xem</button>
                  <button onClick={() => handleDeleteTeacher(t.id)}>Xóa</button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="7" style={{ textAlign: "center" }}>
                Không có giảng viên nào
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Chi tiết giảng viên */}
      {selectedTeacher && (
        <div className="teacher-detail">
          <h3>Chi tiết giảng viên</h3>
          <p>
            <b>Tên:</b> {selectedTeacher.name}
          </p>
          <p>
            <b>Email:</b> {selectedTeacher.email}
          </p>
          <p>
            <b>Điện thoại:</b> {selectedTeacher.phone || "—"}
          </p>
          <p>
            <b>Ngày sinh:</b> {selectedTeacher.birthday || "—"}
          </p>
        </div>
      )}

      {/* Modal thêm giảng viên */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()} // tránh tắt khi bấm trong form
          >
            <h2>Thêm giảng viên mới</h2>
            <form onSubmit={handleAddTeacher}>
              <input
                type="text"
                placeholder="Tên giảng viên"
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
              <input
                type="password"
                placeholder="Mật khẩu"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <input
                type="text"
                placeholder="Số điện thoại"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <input
                type="date"
                value={birthday}
                onChange={(e) => setBirthday(e.target.value)}
              />
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
              />

              {avatarPreview && (
                <img
                  src={avatarPreview}
                  alt="Avatar preview"
                  className="avatar-preview"
                />
              )}
              <div className="modal-buttons">
                <button type="button" onClick={closeModal}>
                  Hủy
                </button>
                <button type="submit">Lưu</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Teachers;
