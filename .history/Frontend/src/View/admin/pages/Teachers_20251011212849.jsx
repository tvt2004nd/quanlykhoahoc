import React, { useEffect, useState } from "react";
// Đảm bảo đường dẫn này đúng tới file api.js của bạn
import { apiFetch } from "../../../utils/api.js";
import "./Teachers.css";

// Hàm tiện ích để định dạng ngày tháng sang YYYY-MM-DD
const formatDateForInput = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  // Kiểm tra nếu ngày tháng không hợp lệ
  if (isNaN(date.getTime())) {
    console.warn("Invalid date string received:", dateString);
    return "";
  }
  return date.toISOString().split("T")[0];
};

function Teachers() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null); // Lưu trữ đối tượng teacher đang chỉnh sửa
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    birthday: "",
    password: "", // Mật khẩu chỉ dùng khi thêm mới
    avatarFile: null, // File avatar mới để upload
    introduce: "", // Trường giới thiệu
  });
  const [avatarPreview, setAvatarPreview] = useState(""); // Để hiển thị preview ảnh

  // Lấy danh sách giảng viên
  const fetchTeachers = async () => {
    setLoading(true);
    setError(""); // Reset lỗi
    try {
      const data = await apiFetch("/admin/users/teachers");
      // Giả sử backend trả về field "introduce" trong object user (hoặc từ user.teacherDetails.introduce)
      const teachersWithIntroduce = data.map((user) => ({
        ...user,
        // Đảm bảo lấy introduce từ teacherDetails nếu có
        introduce: user.teacherDetails ? user.teacherDetails.introduce : "",
        // Định dạng ngày sinh cho hiển thị trong bảng nếu cần,
        // nhưng dữ liệu thật sự đã được format ở backend hoặc bạn sẽ làm trong JSX
        birthday: formatDateForInput(user.birthday), // Format ngay khi fetch để dễ dùng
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
  }, []); // Chỉ chạy một lần khi component mount

  // Xử lý thay đổi input trong form
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));

    // Tạo preview cho ảnh
    if (name === "avatarFile" && files && files[0]) {
      setAvatarPreview(URL.createObjectURL(files[0]));
    } else if (name === "avatarFile" && !files[0]) {
      // Nếu xóa file đã chọn
      setAvatarPreview(
        editingTeacher && editingTeacher.avatar
          ? `http://localhost:8080/uploads/${editingTeacher.avatar}`
          : ""
      );
    }
  };

  // Thêm hoặc cập nhật giảng viên
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); // Hiển thị trạng thái loading khi submit
    setError(""); // Reset lỗi

    try {
      const isEdit = Boolean(editingTeacher);
      const method = "POST"; // Cả thêm và sửa đều dùng POST như bạn định nghĩa ở backend
      const url = isEdit
        ? `/admin/teachers/${editingTeacher.id}` // SỬ DỤNG userId cho URL cập nhật
        : "/admin/add/teacher";

      const body = new FormData();
      body.append("name", formData.fullName);
      body.append("email", formData.email);
      body.append("phone", formData.phone);
      body.append("birthday", formData.birthday);

      if (!isEdit) {
        // Mật khẩu chỉ gửi khi thêm mới
        if (!formData.password) {
          throw new Error("Mật khẩu không được để trống khi thêm mới!");
        }
        body.append("password", formData.password);
      } else {
        // Introduce chỉ gửi khi cập nhật
        body.append("introduce", formData.introduce);
      }

      if (formData.avatarFile) {
        body.append("avatarFile", formData.avatarFile);
      } else if (isEdit && editingTeacher.avatar && !avatarPreview) {
        // Nếu ở chế độ sửa, và không chọn file mới, nhưng preview cũng trống (tức là muốn xóa avatar cũ)
        // Bạn cần một cách để backend biết là muốn xóa avatar.
        // Đây là một cách giả định: gửi một trường đặc biệt
        // body.append("deleteAvatar", "true");
        // Hoặc không gửi avatarFile nào cả, và backend sẽ giữ avatar cũ nếu không có 'deleteAvatar'
        // hoặc xóa nếu có trường đặc biệt. Tùy thuộc vào cách API xử lý.
        // Hiện tại, nếu avatarFile là null, avatar cũ sẽ được giữ (nếu backend không có logic xóa mặc định).
      }

      const result = await apiFetch(url, { method, body }); // apiFetch xử lý FormData
      console.log("API Response:", result);

      alert(isEdit ? "✅ Cập nhật thành công!" : "✅ Thêm mới thành công!");
      setShowForm(false); // Đóng form
      setEditingTeacher(null); // Reset trạng thái chỉnh sửa
      setAvatarPreview(""); // Reset preview ảnh
      fetchTeachers(); // Tải lại danh sách giảng viên
    } catch (err) {
      console.error("❌ Lỗi khi gửi form:", err);
      alert("❌ Lỗi: " + (err.message || "Không thể thực hiện thao tác."));
      setError(err.message || "Lỗi khi xử lý form.");
    } finally {
      setLoading(false);
    }
  };

  // Xóa giảng viên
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

  // Mở form thêm/sửa
  const openForm = (teacher = null) => {
    if (teacher) {
      // Chế độ chỉnh sửa
      setEditingTeacher(teacher);
      setFormData({
        fullName: teacher.name || "",
        email: teacher.email || "",
        phone: teacher.phone || "",
        birthday: formatDateForInput(teacher.birthday), // Định dạng lại cho input type="date"
        password: "", // Luôn để trống mật khẩu khi sửa
        introduce: teacher.introduce || "",
        avatarFile: null, // Reset file input để người dùng chọn lại
      });
      // Thiết lập preview ảnh hiện có của giảng viên
      setAvatarPreview(
        teacher.avatar ? `http://localhost:8080/uploads/${teacher.avatar}` : ""
      );
    } else {
      // Chế độ thêm mới (form trắng)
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
      setAvatarPreview(""); // Đảm bảo preview ảnh cũng trắng
    }
    setShowForm(true); // Hiển thị form
  };

  // Render loading và error message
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
                  autoComplete="off" // Ngăn trình duyệt tự động điền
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
                  autoComplete="off" // Ngăn trình duyệt tự động điền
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
                  autoComplete="off" // Ngăn trình duyệt tự động điền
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
                  autoComplete="off" // Ngăn trình duyệt tự động điền
                />
              </div>

              {/* Trường introduce chỉ hiển thị khi chỉnh sửa */}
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
                    autoComplete="off" // Ngăn trình duyệt tự động điền
                  ></textarea>
                </div>
              )}

              {/* Mật khẩu chỉ hiển thị khi thêm mới */}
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
                    autoComplete="new-password" // Gợi ý trình duyệt đây là mật khẩu mới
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
                    setEditingTeacher(null); // Đảm bảo reset trạng thái
                    setAvatarPreview(""); // Clear preview
                  }}
                  disabled={loading} // Vô hiệu hóa khi đang loading
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="btn btn-success"
                  disabled={loading} // Vô hiệu hóa khi đang loading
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
            <th>ID</th>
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
              <td>{t.id}</td>
              <td>{t.name}</td>
              <td>{t.email}</td>
              <td>{t.phone}</td>
              <td>{t.birthday}</td> {/* Đã được format khi fetch */}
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
