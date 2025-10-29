import React, { useState, useEffect } from "react";
import apiFetch from "../../../utils/api"; // đường dẫn API của bạn
import "./Teachers.css"; // giữ CSS cũ
import { FaEdit, FaTrash } from "react-icons/fa";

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
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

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
    setFormData((prev) => ({ ...prev, [name]: value }));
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
      const payload = {
        ...formData,
        birthday: formData.birthday, // gửi yyyy-MM-dd
      };
      if (editing) {
        await apiFetch(`/admin/teachers/${formData.tId}`, "PUT", payload);
      } else {
        await apiFetch("/admin/add/teacher", "POST", payload);
      }
      resetForm();
      fetchTeachers();
    } catch (error) {
      console.error("❌ API Fetch Error:", error);
    }
  };

  const resetForm = () => {
    setFormData({
      tId: null,
      name: "",
      email: "",
      phone: "",
      birthday: "",
      introduce: "",
    });
    setEditing(false);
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

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  // Filter + Pagination
  const filteredTeachers = teachers.filter((t) =>
    t.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentTeachers = filteredTeachers.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredTeachers.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  return (
    <div className="teachers-page">
      <h2>Quản lý giáo viên</h2>

      <div className="teacher-controls">
        <input
          type="text"
          placeholder="Tìm kiếm giáo viên..."
          value={searchTerm}
          onChange={handleSearch}
        />
      </div>

      {/* Form */}
      <form className="teacher-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Tên</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label>Điện thoại</label>
          <input
            type="text"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
          />
        </div>
        <div className="form-group">
          <label>Ngày sinh</label>
          <input
            type="date"
            name="birthday"
            value={formData.birthday}
            onChange={handleChange}
          />
        </div>
        <div className="form-group">
          <label>Giới thiệu</label>
          <textarea
            name="introduce"
            value={formData.introduce}
            onChange={handleChange}
          />
        </div>
        <div className="form-actions">
          <button type="submit">{editing ? "Cập nhật" : "Thêm"}</button>
          {editing && (
            <button type="button" onClick={resetForm}>
              Hủy
            </button>
          )}
        </div>
      </form>

      {/* Table */}
      <table className="teacher-table">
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
          {currentTeachers.map((t) => (
            <tr key={t.tId}>
              <td>{t.name}</td>
              <td>{t.email}</td>
              <td>{t.phone}</td>
              <td>{t.birthday ? t.birthday.slice(0, 10) : ""}</td>
              <td>{t.introduce}</td>
              <td className="actions">
                <button onClick={() => handleEdit(t)}>
                  <FaEdit /> Chỉnh sửa
                </button>
                <button onClick={() => handleDelete(t.tId)}>
                  <FaTrash /> Xóa
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Pagination */}
      <div className="pagination">
        {Array.from({ length: totalPages }, (_, i) => (
          <button
            key={i}
            onClick={() => paginate(i + 1)}
            className={currentPage === i + 1 ? "active" : ""}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </div>
  );
};

export default Teachers;
