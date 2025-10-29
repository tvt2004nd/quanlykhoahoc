import React, { useState, useEffect } from "react";
import apiFetch from "../api/api"; // giả sử bạn có file api.js

const Teachers = () => {
  const [teachers, setTeachers] = useState([]);
  const [formData, setFormData] = useState({
    tId: null,
    name: "",
    email: "",
    phone: "",
    birthday: "",
    introduce: "",
  });
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    fetchTeachers();
  }, []);

  const fetchTeachers = async () => {
    try {
      const data = await apiFetch("/admin/teachers", "GET");
      setTeachers(data);
    } catch (error) {
      console.error("❌ API Fetch Error:", error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleEdit = (teacher) => {
    setFormData({
      tId: teacher.tId,
      name: teacher.name,
      email: teacher.email,
      phone: teacher.phone,
      birthday: teacher.birthday ? teacher.birthday.slice(0, 10) : "",
      introduce: teacher.introduce || "",
    });
    setEditing(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        // Update teacher
        await apiFetch(`/admin/teachers/${formData.tId}`, "PUT", formData);
      } else {
        // Create teacher
        await apiFetch("/admin/add/teacher", "POST", formData);
      }
      setFormData({
        tId: null,
        name: "",
        email: "",
        phone: "",
        birthday: "",
        introduce: "",
      });
      setEditing(false);
      fetchTeachers();
    } catch (error) {
      console.error("❌ API Fetch Error:", error);
    }
  };

  const handleDelete = async (tId) => {
    if (!window.confirm("Bạn có chắc muốn xóa giáo viên này?")) return;
    try {
      await apiFetch(`/admin/teachers/${tId}`, "DELETE");
      fetchTeachers();
    } catch (error) {
      console.error("❌ API Fetch Error:", error);
    }
  };

  return (
    <div>
      <h2>Danh sách giáo viên</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="name"
          placeholder="Tên giáo viên"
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
        <textarea
          name="introduce"
          placeholder="Giới thiệu"
          value={formData.introduce}
          onChange={handleChange}
        />
        <button type="submit">{editing ? "Cập nhật" : "Thêm"}</button>
      </form>

      <table>
        <thead>
          <tr>
            <th>Tên</th>
            <th>Email</th>
            <th>Điện thoại</th>
            <th>Ngày sinh</th>
            <th>Giới thiệu</th>
            <th>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {teachers.map((t) => (
            <tr key={t.tId ?? t.userId}>
              <td>{t.name}</td>
              <td>{t.email}</td>
              <td>{t.phone}</td>
              <td>{t.birthday ? t.birthday.slice(0, 10) : ""}</td>
              <td>{t.introduce}</td>
              <td>
                <button onClick={() => handleEdit(t)}>Chỉnh sửa</button>
                <button onClick={() => handleDelete(t.tId)}>Xóa</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Teachers;
