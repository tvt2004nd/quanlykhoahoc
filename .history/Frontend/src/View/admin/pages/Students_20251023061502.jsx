import React, { useEffect, useState } from "react";
import { apiFetch } from "../../../utils/api";
import { FaSearch } from "react-icons/fa"; // Giữ FaSearch để đồng bộ với Teachers
import "./Students.css"; // Sử dụng cùng file CSS hoặc file CSS tương tự

const formatDateForInput = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "";
  return date.toISOString().split("T")[0];
};

const formatDisplayDate = (dateString) => {
  if (!dateString) return "Chưa cập nhật";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "Chưa cập nhật";
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};

function Students() {
  // State
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null); // Dùng cho chức năng chỉnh sửa
  const [showDetailModal, setShowDetailModal] = useState(false); // Dùng cho modal xem chi tiết
  const [studentDetail, setStudentDetail] = useState(null);
  const [studentCourses, setStudentCourses] = useState([]);
  const [studentPayments, setStudentPayments] = useState([]);
  const [detailLoading, setDetailLoading] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    birthday: "",
    password: "", // Thêm password cho việc tạo mới
    avatarFile: null,
  });
  const [avatarPreview, setAvatarPreview] = useState("");

  // Fetch all students
  const fetchStudents = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch("/admin/users/students");
      setStudents(data || []);
      setFilteredStudents(data || []);
    } catch (err) {
      console.error("❌ Lỗi tải danh sách học viên:", err);
      setError("Không thể tải danh sách học viên. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // Search logic (đồng bộ với Teachers)
  useEffect(() => {
    const lowerSearch = searchTerm.toLowerCase();
    const filtered = students.filter(
      (u) =>
        u.name?.toLowerCase().includes(lowerSearch) ||
        u.email?.toLowerCase().includes(lowerSearch) ||
        u.phone?.toLowerCase().includes(lowerSearch)
    );
    setFilteredStudents(filtered);
  }, [searchTerm, students]);

  // Handle form changes
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));

    if (name === "avatarFile" && files && files[0]) {
      setAvatarPreview(URL.createObjectURL(files[0]));
    } else if (name === "avatarFile" && !files[0]) {
      // Nếu không có file mới, hiển thị lại avatar cũ nếu đang sửa
      setAvatarPreview(
        editingStudent && editingStudent.avatar
          ? `http://localhost:8080/uploads/${editingStudent.avatar}`
          : ""
      );
    }
  };

  // Handle form submission (add/edit student)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const isEdit = Boolean(editingStudent);
      const method = isEdit ? "PUT" : "POST"; // Sử dụng PUT cho update
      const url = isEdit
        ? `/admin/user/${editingStudent.id}` // Endpoint để cập nhật user
        : "/admin/add/student"; // Endpoint để thêm mới student

      const body = new FormData();
      body.append("name", formData.fullName);
      body.append("email", formData.email);
      body.append("phone", formData.phone);
      body.append("birthday", formData.birthday);

      if (!isEdit && !formData.password) {
        throw new Error("Mật khẩu không được để trống khi thêm mới!");
      }
      if (!isEdit) {
        body.append("password", formData.password);
      }
      // Không cần gửi password khi sửa nếu người dùng không nhập mới
      // Nếu có avatarFile mới, thêm vào body
      if (formData.avatarFile) {
        body.append("avatarFile", formData.avatarFile);
      } else if (
        isEdit &&
        editingStudent.avatar &&
        !avatarPreview.startsWith("blob:")
      ) {
        // Giữ avatar cũ nếu không có file mới và không xóa
        body.append("avatar", editingStudent.avatar);
      }

      await apiFetch(url, { method, body });
      alert(
        isEdit
          ? "✅ Cập nhật học viên thành công!"
          : "✅ Thêm học viên thành công!"
      );
      setShowForm(false);
      setEditingStudent(null);
      setAvatarPreview("");
      fetchStudents(); // Tải lại danh sách sau khi thay đổi
    } catch (err) {
      console.error("❌ Lỗi khi gửi form:", err);
      alert("❌ Lỗi: " + (err.message || "Không thể thực hiện thao tác."));
      setError(err.message || "Lỗi khi xử lý form.");
    } finally {
      setLoading(false);
    }
  };

  // Delete student
  const handleDelete = async (userId) => {
    if (!window.confirm("Bạn có chắc muốn xóa học viên này không?")) return;
    setLoading(true);
    try {
      await apiFetch(`/admin/user/${userId}`, { method: "DELETE" });
      alert("✅ Đã xóa học viên thành công!");
      fetchStudents();
    } catch (err) {
      console.error("❌ Lỗi khi xóa học viên:", err);
      alert("❌ Lỗi: " + (err.message || "Không thể xóa học viên."));
    } finally {
      setLoading(false);
    }
  };

  // Open form for add/edit
  const openForm = (student = null) => {
    if (student) {
      setEditingStudent(student);
      setFormData({
        fullName: student.name || "",
        email: student.email || "",
        phone: student.phone || "",
        birthday: formatDateForInput(student.birthday),
        password: "", // Không hiển thị mật khẩu cũ khi chỉnh sửa
        avatarFile: null,
      });
      setAvatarPreview(
        student.avatar ? `http://localhost:8080/uploads/${student.avatar}` : ""
      );
    } else {
      setEditingStudent(null);
      setFormData({
        fullName: "",
        email: "",
        phone: "",
        birthday: "",
        password: "",
        avatarFile: null,
      });
      setAvatarPreview("");
    }
    setShowForm(true);
  };

  // View student details
  const handleView = async (user) => {
    setShowDetailModal(true);
    setDetailLoading(true);
    setStudentDetail(null);
    setStudentCourses([]);
    setStudentPayments([]);

    try {
      const userDetail = await apiFetch(`/admin/user/detail/${user.id}`);
      const courses = await apiFetch(`/admin/courses/student/${user.id}`);
      const payments = await apiFetch(`/admin/payment/payments/${user.id}`);

      setStudentDetail(userDetail);
      setStudentCourses(courses);
      setStudentPayments(payments);
    } catch (e) {
      console.error("Lỗi khi lấy chi tiết học viên:", e);
      alert("Lỗi khi lấy chi tiết học viên.");
    } finally {
      setDetailLoading(false);
    }
  };

  if (loading && !showForm && !showDetailModal)
    return <p className="admin-students-page">Đang tải dữ liệu...</p>;
  if (error && !showForm && !showDetailModal)
    return (
      <p className="admin-students-page" style={{ color: "red" }}>
        {error}
      </p>
    );

  return (
    <div className="admin-students-page">
      <h2>Quản lý Học viên</h2>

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

      {/* Form thêm/sửa học viên */}
      {showForm && (
        <div className="admin-alert-form-overlay">
          <div className="admin-alert-form">
            <h3>{editingStudent ? "Chỉnh sửa học viên" : "Thêm học viên"}</h3>
            <form onSubmit={handleSubmit}>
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
              {!editingStudent && ( // Chỉ hiển thị trường mật khẩu khi thêm mới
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
                    setEditingStudent(null);
                    setAvatarPreview("");
                  }}
                >
                  Hủy
                </button>
                <button type="submit" className="admin-btn admin-btn-success">
                  {editingStudent ? "Cập nhật" : "Thêm mới"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal xem chi tiết học viên */}
      {showDetailModal && (
        <div className="admin-alert-form-overlay">
          {" "}
          {/* Dùng lại overlay */}
          <div className="admin-alert-form admin-detail-modal">
            <h3>Thông tin học viên</h3>
            {detailLoading ? (
              <p>Đang tải chi tiết...</p>
            ) : studentDetail ? (
              <div>
                <div className="student-detail-header">
                  <img
                    src={
                      studentDetail.avatar
                        ? studentDetail.avatar.startsWith("http")
                          ? studentDetail.avatar
                          : `http://localhost:8080/uploads/${studentDetail.avatar}`
                        : "https://via.placeholder.com/100?text=No+Avatar" // Placeholder nếu không có avatar
                    }
                    alt="avatar"
                    className="student-detail-avatar"
                  />
                  <div>
                    <p>
                      <b>Họ tên:</b> {studentDetail.name}
                    </p>
                    <p>
                      <b>Email:</b> {studentDetail.email}
                    </p>
                    <p>
                      <b>Số điện thoại:</b>{" "}
                      {studentDetail.phone || "Chưa cập nhật"}
                    </p>
                    <p>
                      <b>Ngày sinh:</b>{" "}
                      {formatDisplayDate(studentDetail.birthday)}
                    </p>
                  </div>
                </div>

                <div className="student-detail-section">
                  <h4>Khóa học đã mua:</h4>
                  {studentCourses && studentCourses.length > 0 ? (
                    <ul className="detail-list">
                      {studentCourses.map((course) => (
                        <li key={course.id}>
                          <span className="course-tag">{course.name}</span> -
                          Giá:{" "}
                          <b>
                            {course.price?.toLocaleString("vi-VN", {
                              style: "currency",
                              currency: "VND",
                            })}
                          </b>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>Chưa mua khóa học nào.</p>
                  )}
                </div>

                <div className="student-detail-section">
                  <h4>Lịch sử thanh toán:</h4>
                  {studentPayments && studentPayments.length > 0 ? (
                    <ul className="detail-list">
                      {studentPayments.map((pay, index) => (
                        <li key={index}>
                          <span>
                            <b>Ngày:</b>{" "}
                            {pay.date
                              ? new Date(pay.date).toLocaleDateString("vi-VN")
                              : "N/A"}
                            {" | "}
                            <b>Số tiền:</b>{" "}
                            {pay.amount?.toLocaleString("vi-VN", {
                              style: "currency",
                              currency: "VND",
                            })}
                            {" | "}
                            <b>PTTT:</b> {pay.method}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>Chưa có thanh toán nào.</p>
                  )}
                </div>
                <div className="admin-form-buttons">
                  <button
                    type="button"
                    className="admin-btn admin-btn-secondary"
                    onClick={() => setShowDetailModal(false)}
                  >
                    Đóng
                  </button>
                </div>
              </div>
            ) : (
              <p>Không thể tải thông tin chi tiết.</p>
            )}
          </div>
        </div>
      )}

      {/* Bảng học viên */}
      <table className="admin-teacher-table">
        {" "}
        {/* Dùng lại style của teacher table */}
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
          {filteredStudents.length > 0 ? (
            filteredStudents.map((s) => (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td>{s.email}</td>
                <td>{s.phone || "Chưa cập nhật"}</td>
                <td>{formatDisplayDate(s.birthday)}</td>
                <td>
                  {s.avatar ? (
                    <img
                      src={
                        s.avatar.startsWith("http")
                          ? s.avatar
                          : `http://localhost:8080/uploads/${s.avatar}`
                      }
                      alt="avatar"
                      className="admin-teacher-avatar" // Dùng lại style của teacher avatar
                    />
                  ) : (
                    "👤"
                  )}
                </td>
                <td>
                  <button
                    className="admin-btn admin-btn-info"
                    onClick={() => handleView(s)}
                  >
                    👁️ Xem
                  </button>
                  <button
                    className="admin-btn admin-btn-warning"
                    onClick={() => openForm(s)}
                  >
                    ✏️ Sửa
                  </button>
                  <button
                    className="admin-btn admin-btn-danger"
                    onClick={() => handleDelete(s.id)}
                  >
                    🗑️ Xóa
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6" style={{ textAlign: "center" }}>
                Không tìm thấy học viên nào.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Students;
