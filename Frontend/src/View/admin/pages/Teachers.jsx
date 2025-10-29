import React, { useEffect, useState, useMemo } from "react";
import { apiFetch } from "../../../utils/api.js";
import { FaSearch } from "react-icons/fa";
import "./Teachers.css"; // Sử dụng file CSS này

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

// Định nghĩa trạng thái form ban đầu (RỖNG)
const INITIAL_FORM_DATA = {
  fullName: "",
  email: "",
  phone: "",
  birthday: "",
  password: "",
  avatarFile: null,
  introduce: "",
};

function Teachers() {
  const [teachers, setTeachers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);

  // Sử dụng INITIAL_FORM_DATA để khởi tạo
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);

  const [avatarPreview, setAvatarPreview] = useState("");

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [teachersPerPage, setTeachersPerPage] = useState(10); // Số giảng viên mỗi trang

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
      setCurrentPage(1); // Reset to first page on new data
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

  // Filter teachers based on search term
  const filteredTeachers = useMemo(() => {
    const lowerSearch = searchTerm.toLowerCase();
    return teachers.filter(
      (t) =>
        t.name?.toLowerCase().includes(lowerSearch) ||
        t.email?.toLowerCase().includes(lowerSearch) ||
        t.phone?.toLowerCase().includes(lowerSearch)
    );
  }, [searchTerm, teachers]);

  // Pagination logic
  const indexOfLastTeacher = currentPage * teachersPerPage;
  const indexOfFirstTeacher = indexOfLastTeacher - teachersPerPage;
  const currentTeachers = filteredTeachers.slice(
    indexOfFirstTeacher,
    indexOfLastTeacher
  );
  const totalPages = Math.ceil(filteredTeachers.length / teachersPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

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
      const method = isEdit ? "PUT" : "POST"; // Changed method for edit to PUT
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
      } else if (isEdit && !avatarPreview && !formData.avatarFile) {
        // Handle case where user might want to remove avatar during edit if necessary,
        // otherwise, we just keep the existing one if no new file is provided.
      }

      await apiFetch(url, { method, body });
      alert(isEdit ? "✅ Cập nhật thành công!" : "✅ Thêm mới thành công!");
      setShowForm(false);
      setEditingTeacher(null);
      setAvatarPreview("");
      // Đảm bảo reset form state sau khi submit thành công
      setFormData(INITIAL_FORM_DATA);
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
      // Logic khi chỉnh sửa
      setEditingTeacher(teacher);
      setFormData({
        fullName: teacher.name || "",
        email: teacher.email || "",
        phone: teacher.phone || "",
        birthday: formatDateForInput(teacher.birthday),
        password: "", // Password should not be pre-filled for security
        introduce: teacher.introduce || "",
        avatarFile: null, // Reset file input
      });
      setAvatarPreview(
        teacher.avatar ? `http://localhost:8080/uploads/${teacher.avatar}` : ""
      );
    } else {
      // Logic khi THÊM MỚI (clear form)
      setEditingTeacher(null);
      setFormData(INITIAL_FORM_DATA); // Đặt lại form về trạng thái rỗng
      setAvatarPreview("");
    }
    setShowForm(true);
  };

  if (loading && !showForm)
    return <p className="teacher-manager-page">Đang tải dữ liệu...</p>;
  if (error && !showForm)
    return (
      <p className="teacher-manager-page" style={{ color: "red" }}>
        {error}
      </p>
    );

  return (
    <div className="teacher-manager-page">
      <h1>Quản lý Giảng viên</h1>

      {/* 🔍 Thanh tìm kiếm */}
      <div className="teacher-manager-toolbar">
        <div className="teacher-manager-search-bar">
          <FaSearch className="teacher-manager-search-icon" />
          <input
            type="text"
            placeholder="Tìm kiếm theo tên, email hoặc số điện thoại..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1); // Reset to first page on search
            }}
          />
        </div>
        <button
          className="teacher-manager-btn teacher-manager-btn-primary"
          onClick={() => openForm()}
        >
          ➕ Thêm mới
        </button>
      </div>

      {/* Form thêm/sửa */}
      {showForm && (
        <div className="teacher-manager-alert-form-overlay">
          <div className="teacher-manager-alert-form">
            <h3>
              {editingTeacher ? "Chỉnh sửa giảng viên" : "Thêm giảng viên"}
            </h3>
            {/* THÊM autocomplete="off" VÀO FORM ĐỂ NGĂN CHẶN TỰ ĐỘNG ĐIỀN CỦA TRÌNH DUYỆT */}
            <form onSubmit={handleSubmit} autoComplete="off">
              <div className="teacher-manager-form-group">
                <label>Họ tên:</label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="teacher-manager-form-group">
                <label>Email:</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="teacher-manager-form-group">
                <label>Điện thoại:</label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>
              <div className="teacher-manager-form-group">
                <label>Ngày sinh:</label>
                <input
                  type="date"
                  name="birthday"
                  value={formData.birthday}
                  onChange={handleChange}
                />
              </div>
              {!editingTeacher && (
                <div className="teacher-manager-form-group">
                  <label>Mật khẩu:</label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    // SỬ DỤNG "new-password" THƯỜNG HIỆU QUẢ HƠN "off" ĐỂ NGĂN CHẶN AUTOFILL MẬT KHẨU
                    autoComplete="new-password"
                  />
                </div>
              )}
              {editingTeacher && ( // Only show introduce for editing
                <div className="teacher-manager-form-group">
                  <label>Giới thiệu:</label>
                  <textarea
                    name="introduce"
                    value={formData.introduce}
                    onChange={handleChange}
                    rows="4"
                  ></textarea>
                </div>
              )}
              <div className="teacher-manager-form-group">
                <label>Ảnh đại diện:</label>
                <input
                  type="file"
                  name="avatarFile"
                  accept="image/*"
                  onChange={handleChange}
                />
                {(avatarPreview ||
                  (editingTeacher && editingTeacher.avatar)) && (
                  <img
                    src={
                      avatarPreview ||
                      `http://localhost:8080/uploads/${editingTeacher.avatar}`
                    }
                    alt="preview"
                    className="teacher-manager-avatar-preview"
                  />
                )}
              </div>
              <div className="teacher-manager-form-buttons">
                <button
                  type="button"
                  className="teacher-manager-btn teacher-manager-btn-secondary"
                  onClick={() => {
                    setShowForm(false);
                    setEditingTeacher(null);
                    setAvatarPreview("");
                    // Reset formData khi người dùng hủy form
                    setFormData(INITIAL_FORM_DATA);
                  }}
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="teacher-manager-btn teacher-manager-btn-success"
                >
                  {editingTeacher ? "Cập nhật" : "Thêm mới"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bảng giảng viên */}
      <table className="teacher-manager-table">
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
          {currentTeachers.length > 0 ? (
            currentTeachers.map((t) => (
              <tr key={t.id}>
                <td>{t.name}</td>
                <td>{t.email}</td>
                <td>{t.phone || "N/A"}</td>
                <td>{formatDisplayDate(t.birthday)}</td>
                <td>
                  {t.avatar ? (
                    <img
                      src={`http://localhost:8080/uploads/${t.avatar}`}
                      alt="avatar"
                      className="teacher-manager-avatar"
                    />
                  ) : (
                    "👤"
                  )}
                </td>
                <td>
                  <button
                    className="teacher-manager-btn teacher-manager-btn-warning"
                    onClick={() => openForm(t)}
                  >
                    ✏️ Sửa
                  </button>
                  <button
                    className="teacher-manager-btn teacher-manager-btn-danger"
                    onClick={() => handleDelete(t.id)}
                  >
                    🗑️ Xóa
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6" style={{ textAlign: "center" }}>
                Không tìm thấy giảng viên nào.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Pagination Controls */}
      {filteredTeachers.length > teachersPerPage && (
        <div className="teacher-manager-pagination">
          <button
            onClick={() => paginate(currentPage - 1)}
            disabled={currentPage === 1}
            className="teacher-manager-btn teacher-manager-btn-secondary"
          >
            &laquo; Trước
          </button>
          {[...Array(totalPages).keys()].map((number) => (
            <button
              key={number + 1}
              onClick={() => paginate(number + 1)}
              className={`teacher-manager-btn ${
                currentPage === number + 1
                  ? "teacher-manager-btn-primary"
                  : "teacher-manager-btn-secondary"
              }`}
            >
              {number + 1}
            </button>
          ))}
          <button
            onClick={() => paginate(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="teacher-manager-btn teacher-manager-btn-secondary"
          >
            Sau &raquo;
          </button>
          <select
            value={teachersPerPage}
            onChange={(e) => {
              setTeachersPerPage(Number(e.target.value));
              setCurrentPage(1); // Reset to first page when changing items per page
            }}
            className="teacher-manager-per-page-select"
          >
            <option value="5">5</option>
            <option value="10">10</option>
            <option value="20">20</option>
            <option value="50">50</option>
          </select>
        </div>
      )}
    </div>
  );
}

export default Teachers;
