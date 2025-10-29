import React, { useState, useEffect } from "react";
import { apiFetch } from "../../../utils/api";
import "./TeacherProfile.css";
import { FaEdit, FaSave, FaCameraRetro } from "react-icons/fa";

export default function TeacherProfile() {
  const [userInfo, setUserInfo] = useState({
    id: "",
    name: "",
    email: "",
    phone: "",
    birthday: "", // Định dạng YYYY-MM-DD
    avatar: "",
    introduce: "",
  });
  const [originalUserInfo, setOriginalUserInfo] = useState({});
  const [isEditing, setIsEditing] = useState({
    name: false,
    phone: false,
    birthday: false,
    introduce: false,
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");

  const DEFAULT_AVATAR = "/path/to/default/avatar.png"; // Thay bằng đường dẫn ảnh mặc định của bạn

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      const data = await apiFetch("/teacher/profile");

      // *** ĐÃ CẬP NHẬT GIẢI PHÁP: Xử lý ngày sinh để tránh lỗi lệch múi giờ ***
      let formattedBirthday = "";
      if (data.birthday) {
        // Tách chuỗi YYYY-MM-DD nhận được từ Server
        const parts = data.birthday.split("-").map((p) => parseInt(p, 10));

        // Tạo đối tượng Date sử dụng cú pháp (year, monthIndex, day)
        // Cú pháp này sẽ tạo đối tượng Date theo MÚI GIỜ ĐỊA PHƯA (Local Time),
        // ngăn chặn việc JavaScript mặc định hiểu là 00:00:00 UTC và gây ra lỗi lùi ngày.
        // MonthIndex là tháng - 1.
        const localDate = new Date(parts[0], parts[1] - 1, parts[2]);

        // Trích xuất lại chuỗi YYYY-MM-DD từ đối tượng Date địa phương
        const year = localDate.getFullYear();
        // Lấy tháng và thêm '0' đằng trước nếu cần
        const month = String(localDate.getMonth() + 1).padStart(2, "0");
        // Lấy ngày và thêm '0' đằng trước nếu cần
        const day = String(localDate.getDate()).padStart(2, "0");

        formattedBirthday = `${year}-${month}-${day}`;
      }
      // *** KẾT THÚC CẬP NHẬT ***

      setUserInfo({
        ...data,
        birthday: formattedBirthday,
      });
      setOriginalUserInfo({
        ...data,
        birthday: formattedBirthday,
      });

      setAvatarPreview(
        data.avatar
          ? `http://localhost:8080/uploads/${data.avatar}`
          : DEFAULT_AVATAR
      );

      setMessage("");
      setError("");
    } catch (err) {
      console.error("Failed to fetch teacher profile:", err);
      setError(err.message || "Không thể tải thông tin hồ sơ.");
      setMessage("");
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserInfo((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditToggle = (field) => {
    setIsEditing((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleUpdateInfo = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("Đang cập nhật...");

    let updatePromises = [];
    let hasChanges = false;

    // --- 1. Cập nhật thông tin User (tên, sđt, ngày sinh) ---
    // Tạo payload từ userInfo hiện tại
    const userUpdatesPayload = {
      name: userInfo.name,
      phone: userInfo.phone,
      birthday: userInfo.birthday, // Đã ở định dạng YYYY-MM-DD
      // Không cần gửi ID vì server sẽ lấy từ phiên đăng nhập
      // Không gửi email vì nó là read-only
    };

    // Kiểm tra thay đổi trong thông tin cá nhân
    if (
      userUpdatesPayload.name !== originalUserInfo.name ||
      userUpdatesPayload.phone !== originalUserInfo.phone ||
      userUpdatesPayload.birthday !== originalUserInfo.birthday
    ) {
      hasChanges = true;
      updatePromises.push(
        apiFetch("/teacher/profile/user-info", {
          method: "PUT",
          body: userUpdatesPayload, // apiFetch sẽ tự JSON.stringify và set Content-Type: application/json
        })
      );
    }

    // --- 2. Cập nhật Introduce ---
    if (userInfo.introduce !== originalUserInfo.introduce) {
      hasChanges = true;
      updatePromises.push(
        apiFetch("/teacher/profile/introduce", {
          method: "PUT",
          body: userInfo.introduce, // Gửi chuỗi introduce TRỰC TIẾP
          headers: { "Content-Type": "text/plain;charset=UTF-8" }, // Chỉ định Content-Type chính xác
        })
      );
    }

    // --- 3. Cập nhật Avatar ---
    if (avatarFile) {
      hasChanges = true;
      const formData = new FormData();
      formData.append("avatarFile", avatarFile);
      updatePromises.push(
        apiFetch("/teacher/profile/avatar", {
          method: "PUT",
          body: formData, // FormData sẽ tự xử lý Content-Type: multipart/form-data
          // KHÔNG CẦN THÊM HEADERS Ở ĐÂY CHO FORMDATA VÌ apiFetch đã xử lý (hoặc sẽ xử lý)
        })
      );
    }

    if (!hasChanges) {
      setMessage("Không có thay đổi nào để lưu.");
      setError("");
      return;
    }

    try {
      // Chờ tất cả các yêu cầu cập nhật hoàn thành
      await Promise.all(updatePromises);

      setMessage("Cập nhật hồ sơ thành công!");
      setError("");
      // Sau khi tất cả cập nhật xong, fetch lại profile để đồng bộ UI với dữ liệu mới nhất
      await fetchProfileData();
      setIsEditing({
        name: false,
        phone: false,
        birthday: false,
        introduce: false,
      });
      setAvatarFile(null); // Đặt lại file avatar sau khi upload
    } catch (err) {
      console.error("Failed to update teacher profile:", err);
      setError(err.message || "Cập nhật hồ sơ thất bại.");
      setMessage("");
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("Đang đổi mật khẩu...");

    if (newPassword !== confirmNewPassword) {
      setError("Mật khẩu mới và xác nhận mật khẩu không khớp!");
      setMessage("");
      return;
    }

    if (!oldPassword || !newPassword || !confirmNewPassword) {
      setError("Vui lòng điền đầy đủ các trường mật khẩu.");
      setMessage("");
      return;
    }

    try {
      // Các tham số được truyền qua URL query string
      await apiFetch(
        `/teacher/change-password?oldPassword=${encodeURIComponent(
          oldPassword
        )}&newPassword=${encodeURIComponent(newPassword)}`,
        {
          method: "PUT",
          // Không cần body và Content-Type đặc biệt vì tất cả ở query params
        }
      );
      setMessage("Đổi mật khẩu thành công!");
      setError("");
      setOldPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setShowPasswordModal(false);
    } catch (err) {
      console.error("Failed to change password:", err);
      setError(err.message || "Đổi mật khẩu thất bại.");
      setMessage("");
    }
  };

  return (
    <div className="teacher-profile-container">
      <h1 className="teacher-profile-title">
        <FaEdit /> Hồ sơ Giảng viên
      </h1>

      {message && (
        <p className={`teacher-profile-message success`}>{message}</p>
      )}
      {error && <p className={`teacher-profile-message error`}>{error}</p>}

      <form onSubmit={handleUpdateInfo}>
        <div className="teacher-profile-section">
          <h3 className="teacher-profile-section-title">Thông tin Cá nhân</h3>
          <div className="teacher-profile-avatar-upload">
            <img
              src={avatarPreview}
              alt="Avatar"
              className="teacher-profile-avatar"
            />
            <div className="teacher-profile-file-input-wrapper">
              <FaCameraRetro /> Đổi ảnh đại diện
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="teacher-profile-file-input"
              />
            </div>
          </div>

          <div className="teacher-profile-form">
            <div className="teacher-profile-form-group">
              <label htmlFor="name" className="teacher-profile-label">
                Họ và Tên:
              </label>
              <input
                id="name"
                type="text"
                name="name"
                value={userInfo.name || ""}
                onChange={handleInputChange}
                disabled={!isEditing.name}
                className="teacher-profile-input"
              />
              <FaEdit
                className="teacher-profile-edit-icon"
                onClick={() => handleEditToggle("name")}
              />
            </div>

            <div className="teacher-profile-form-group">
              <label htmlFor="email" className="teacher-profile-label">
                Email:
              </label>
              <input
                id="email"
                type="email"
                name="email"
                value={userInfo.email || ""}
                disabled
                readOnly
                className="teacher-profile-input"
              />
            </div>

            <div className="teacher-profile-form-group">
              <label htmlFor="phone" className="teacher-profile-label">
                Số điện thoại:
              </label>
              <input
                id="phone"
                type="text"
                name="phone"
                value={userInfo.phone || ""}
                onChange={handleInputChange}
                disabled={!isEditing.phone}
                className="teacher-profile-input"
              />
              <FaEdit
                className="teacher-profile-edit-icon"
                onClick={() => handleEditToggle("phone")}
              />
            </div>

            <div className="teacher-profile-form-group">
              <label htmlFor="birthday" className="teacher-profile-label">
                Ngày sinh:
              </label>
              <input
                id="birthday"
                type="date"
                name="birthday"
                value={userInfo.birthday || ""}
                onChange={handleInputChange}
                disabled={!isEditing.birthday}
                className="teacher-profile-input"
              />
              <FaEdit
                className="teacher-profile-edit-icon"
                onClick={() => handleEditToggle("birthday")}
              />
            </div>
          </div>
        </div>

        <div className="teacher-profile-section">
          <h3 className="teacher-profile-section-title">Giới thiệu</h3>
          <div
            className="teacher-profile-form-group"
            style={{ alignItems: "flex-start" }}
          >
            <label htmlFor="introduce" className="teacher-profile-label">
              Giới thiệu:
            </label>
            <textarea
              id="introduce"
              name="introduce"
              value={userInfo.introduce || ""}
              onChange={handleInputChange}
              disabled={!isEditing.introduce}
              rows="5"
              className="teacher-profile-textarea"
            />
            <FaEdit
              className="teacher-profile-edit-icon"
              onClick={() => handleEditToggle("introduce")}
            />
          </div>
        </div>

        <div className="teacher-profile-actions">
          <button type="submit" className="teacher-profile-button save">
            <FaSave /> Lưu Thay Đổi
          </button>
          <button
            type="button"
            className="teacher-profile-button change-password"
            onClick={() => setShowPasswordModal(true)}
          >
            Đổi Mật Khẩu
          </button>
        </div>
      </form>

      {/* Change Password Modal */}
      {showPasswordModal && (
        <div className="teacher-profile-modal-overlay">
          <div className="teacher-profile-modal-content">
            <h3 className="teacher-profile-modal-title">Đổi Mật Khẩu</h3>
            <form onSubmit={handleChangePassword}>
              <div className="teacher-profile-modal-form-group">
                <label
                  htmlFor="oldPassword"
                  className="teacher-profile-modal-label"
                >
                  Mật khẩu cũ:
                </label>
                <input
                  id="oldPassword"
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="teacher-profile-modal-input"
                  required
                />
              </div>
              <div className="teacher-profile-modal-form-group">
                <label
                  htmlFor="newPassword"
                  className="teacher-profile-modal-label"
                >
                  Mật khẩu mới:
                </label>
                <input
                  id="newPassword"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="teacher-profile-modal-input"
                  required
                />
              </div>
              <div className="teacher-profile-modal-form-group">
                <label
                  htmlFor="confirmNewPassword"
                  className="teacher-profile-modal-label"
                >
                  Xác nhận mật khẩu mới:
                </label>
                <input
                  id="confirmNewPassword"
                  type="password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  className="teacher-profile-modal-input"
                  required
                />
              </div>
              <div className="teacher-profile-modal-actions">
                <button
                  type="button"
                  className="teacher-profile-modal-button cancel"
                  onClick={() => setShowPasswordModal(false)}
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="teacher-profile-modal-button submit"
                >
                  Xác nhận
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
