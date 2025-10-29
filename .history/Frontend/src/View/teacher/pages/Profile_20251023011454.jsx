import React, { useState, useEffect } from "react";
import { apiFetch } from "../../../utils/api"; // Adjust path as necessary
import "./TeacherProfile.css"; // Import the new CSS file
import { FaEdit, FaSave, FaCameraRetro } from "react-icons/fa"; // Import icons

export default function TeacherProfile() {
  const [userInfo, setUserInfo] = useState({
    id: "",
    name: "",
    email: "",
    phone: "",
    birthday: "",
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

  const DEFAULT_AVATAR = "/path/to/default/avatar.png"; // Set a default avatar path

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      const data = await apiFetch("/teacher/profile");
      setUserInfo(data);
      setOriginalUserInfo(data); // Store original data for comparison

      // Set avatar preview based on fetched data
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
    // No need to reset to original here; it will be handled on save or re-fetch
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file)); // Show instant preview
    }
  };

  const handleUpdateInfo = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("Đang cập nhật...");

    const formData = new FormData();
    let hasChangesToSave = false; // Flag to check if any user data or avatar has changed

    // 1. Prepare the 'user' part: Include all editable fields from userInfo
    // This ensures the backend receives a complete User object for mapping
    const userPayload = {
      id: userInfo.id, // Include ID if the backend needs it for identification
      name: userInfo.name,
      phone: userInfo.phone,
      // Ensure birthday is in 'YYYY-MM-DD' format if it's not null/undefined
      birthday: userInfo.birthday
        ? userInfo.birthday instanceof Date
          ? userInfo.birthday.toISOString().split("T")[0]
          : userInfo.birthday
        : null, // Send null if birthday is empty or null
      // email is read-only and typically not part of the update payload for security reasons.
      // If your backend *requires* it in the Users object for RequestPart, add: email: userInfo.email,
    };

    // 1.1 Check if any user-related data (name, phone, birthday) has changed compared to originalUserInfo
    const originalBirthdayFormatted = originalUserInfo.birthday
      ? originalUserInfo.birthday instanceof Date
        ? originalUserInfo.birthday.toISOString().split("T")[0]
        : originalUserInfo.birthday
      : null;

    if (
      userPayload.name !== originalUserInfo.name ||
      userPayload.phone !== originalUserInfo.phone ||
      userPayload.birthday !== originalBirthdayFormatted
    ) {
      hasChangesToSave = true;
    }

    // Append the JSON string of the userPayload for the @RequestPart("user")
    // This will be parsed by Spring into the Users object.
    formData.append("user", JSON.stringify(userPayload));

    // 2. Prepare the 'introduce' part
    if (userInfo.introduce !== originalUserInfo.introduce) {
      formData.append("introduce", userInfo.introduce);
      hasChangesToSave = true;
    } else {
      // Always send 'introduce' if it exists in current state, even if unchanged,
      // because it's a separate @RequestPart and backend might implicitly null it if not sent.
      if (userInfo.introduce) {
        formData.append("introduce", userInfo.introduce);
      } else {
        // If introduce is currently empty/null and unchanged, still send an empty string
        // if backend expects the part to always be present or to explicitly clear.
        // Otherwise, if required=false for introduce, you could omit this.
        // For safety, let's send an empty string if it's currently empty.
        formData.append("introduce", "");
      }
    }

    // 3. Handle avatar file
    if (avatarFile) {
      formData.append("avatarFile", avatarFile);
      hasChangesToSave = true; // Avatar change also counts as a change to save
    }

    // If no actual changes occurred in user data, introduce, or avatar, then don't send API request
    if (!hasChangesToSave) {
      setMessage("Không có thay đổi nào để lưu.");
      setError("");
      return;
    }

    try {
      await apiFetch("/teacher/profile", {
        method: "PUT",
        headers: {}, // Do NOT set 'Content-Type' here, let browser handle for FormData
        body: formData,
      });
      setMessage("Cập nhật hồ sơ thành công!");
      setError("");
      fetchProfileData(); // Re-fetch all data to ensure UI is updated with latest from server
      // Reset editing states and avatar file
      setIsEditing({
        name: false,
        phone: false,
        birthday: false,
        introduce: false,
      });
      setAvatarFile(null); // Clear selected avatar file after successful upload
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

    // Check if new password is different from old password (if we had access to it)
    // For now, we only check for oldPassword correctness on the backend.

    try {
      // The API expects oldPassword and newPassword as @RequestParam
      // So, send them directly in the query string or as URLSearchParams.
      // Using query string for simplicity here.
      await apiFetch(
        `/teacher/change-password?oldPassword=${oldPassword}&newPassword=${newPassword}`,
        {
          method: "PUT",
          headers: {
            // No specific Content-Type needed if sent as query params.
            // If backend expects x-www-form-urlencoded, you'd use URLSearchParams for body.
            // Based on your backend, query params are fine.
          },
        }
      );
      setMessage("Đổi mật khẩu thành công!");
      setError("");
      setOldPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setShowPasswordModal(false); // Close modal on success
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
