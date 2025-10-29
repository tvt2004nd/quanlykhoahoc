import React, { useState, useEffect } from "react";
import { apiFetch } from "../../../utils/api";
import "./Profile.css";
import Swal from "sweetalert2";
import "@fortawesome/fontawesome-free/css/all.min.css"; // Import Font Awesome CSS

export default function Profile() {
  const [userInfo, setUserInfo] = useState({
    id: null,
    name: "",
    email: "",
    phone: "",
    birthday: "",
    avatar: "",
  });

  // State để lưu trữ giá trị đang chỉnh sửa cho từng trường
  const [editingField, setEditingField] = useState(null); // 'name', 'phone', 'birthday'
  const [editedValue, setEditedValue] = useState("");

  const [avatarFile, setAvatarFile] = useState(null); // For handling new avatar file upload

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    setLoading(true);
    try {
      const data = await apiFetch("/student/profile");
      setUserInfo({
        id: data.id,
        name: data.name,
        email: data.email,
        phone: data.phone || "",
        birthday: data.birthday
          ? new Date(data.birthday).toISOString().split("T")[0]
          : "",
        avatar: data.avatar || "",
      });
      setError("");
    } catch (err) {
      console.error("Error fetching user profile:", err);
      const errorMessage =
        err.message || "Không thể tải thông tin hồ sơ. Vui lòng thử lại.";
      Swal.fire({
        title: "Lỗi!",
        text: errorMessage,
        icon: "error",
        confirmButtonColor: "#e63757",
      });
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const openChangePasswordModal = () => {
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setMessage("");
    setError("");
    setShowChangePasswordModal(true);
  };

  const closeChangePasswordModal = () => {
    setShowChangePasswordModal(false);
    setMessage("");
    setError("");
  };

  const handleEditClick = (field) => {
    setEditingField(field);
    setEditedValue(userInfo[field] || ""); // Set current value to edit
    setMessage("");
    setError("");
  };

  const handleCancelEdit = () => {
    setEditingField(null);
    setEditedValue("");
    setMessage("");
    setError("");
  };

  const handleSaveEdit = async () => {
    setMessage("");
    setError("");

    if (!userInfo.id) {
      setError("Không thể cập nhật: Không có ID người dùng.");
      Swal.fire({
        title: "Lỗi!",
        text: "Không thể cập nhật: Không có ID người dùng.",
        icon: "error",
        confirmButtonColor: "#e63757",
      });
      return;
    }

    const payload = { ...userInfo, [editingField]: editedValue };
    const formData = new FormData();
    formData.append("name", payload.name);
    formData.append("phone", payload.phone);
    formData.append("birthday", payload.birthday);
    // avatarFile will be handled by a separate function or direct upload logic if needed
    // For single field update, we send all fields. Ensure backend handles partial updates if possible.

    try {
      // For single field update, we send only the changed field if the backend supports PATCH.
      // If backend only supports PUT for full profile, we send all fields with the updated one.
      // Assuming PUT for full profile update for simplicity here.
      const response = await apiFetch(`/update/${userInfo.id}/profile`, {
        method: "PUT",
        body: formData, // FormData doesn't directly support JSON, so recreate it for this update
      });

      Swal.fire({
        title: "Thành công!",
        text: "Cập nhật thông tin thành công!",
        icon: "success",
        confirmButtonColor: "#5624d0",
      });
      setUserInfo((prev) => ({ ...prev, [editingField]: editedValue }));
      setEditingField(null);
      setEditedValue("");
    } catch (err) {
      console.error("Error updating profile field:", err);
      const errorMessage =
        err.message || "Cập nhật thông tin thất bại! Vui lòng thử lại.";
      Swal.fire({
        title: "Lỗi!",
        text: errorMessage,
        icon: "error",
        confirmButtonColor: "#e63757",
      });
      setError(errorMessage);
    }
  };

  const handleAvatarUpload = async (file) => {
    setMessage("");
    setError("");
    if (!file) return;

    if (!userInfo.id) {
      setError("Không thể cập nhật ảnh đại diện: Không có ID người dùng.");
      Swal.fire({
        title: "Lỗi!",
        text: "Không thể cập nhật ảnh đại diện: Không có ID người dùng.",
        icon: "error",
        confirmButtonColor: "#e63757",
      });
      return;
    }

    const formData = new FormData();
    formData.append("avatarFile", file);

    try {
      const response = await apiFetch(`/update/${userInfo.id}/profile`, {
        method: "PUT", // Assuming your PUT endpoint handles avatar update
        body: formData,
      });

      Swal.fire({
        title: "Thành công!",
        text: response || "Cập nhật ảnh đại diện thành công!",
        icon: "success",
        confirmButtonColor: "#5624d0",
      });
      fetchUserProfile(); // Re-fetch to get new avatar URL
      setAvatarFile(null); // Clear selected file
    } catch (err) {
      console.error("Error uploading avatar:", err);
      const errorMessage =
        err.message || "Tải ảnh đại diện thất bại! Vui lòng thử lại.";
      Swal.fire({
        title: "Lỗi!",
        text: errorMessage,
        icon: "error",
        confirmButtonColor: "#e63757",
      });
      setError(errorMessage);
    }
  };

  const handleChangePasswordSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!userInfo.id) {
      setError("Không thể đổi mật khẩu: Không có ID người dùng.");
      Swal.fire({
        title: "Lỗi!",
        text: "Không thể đổi mật khẩu: Không có ID người dùng.",
        icon: "error",
        confirmButtonColor: "#e63757",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Mật khẩu mới và xác nhận mật khẩu không khớp!");
      Swal.fire({
        title: "Lỗi!",
        text: "Mật khẩu mới và xác nhận mật khẩu không khớp!",
        icon: "error",
        confirmButtonColor: "#e63757",
      });
      return;
    }
    if (!oldPassword || !newPassword || !confirmPassword) {
      setError("Vui lòng điền đầy đủ các trường mật khẩu.");
      Swal.fire({
        title: "Lỗi!",
        text: "Vui lòng điền đầy đủ các trường mật khẩu.",
        icon: "error",
        confirmButtonColor: "#e63757",
      });
      return;
    }
    if (newPassword.length < 6) {
      setError("Mật khẩu mới phải có ít nhất 6 ký tự.");
      Swal.fire({
        title: "Lỗi!",
        text: "Mật khẩu mới phải có ít nhất 6 ký tự.",
        icon: "error",
        confirmButtonColor: "#e63757",
      });
      return;
    }

    try {
      const params = new URLSearchParams();
      params.append("oldPass", oldPassword);
      params.append("newPass", newPassword);

      const response = await apiFetch(
        `/student/${userInfo.id}/changePassword`,
        {
          method: "POST",
          body: params,
        }
      );
      Swal.fire({
        title: "Thành công!",
        text: response || "Đổi mật khẩu thành công!",
        icon: "success",
        confirmButtonColor: "#5624d0",
      });
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      closeChangePasswordModal();
    } catch (err) {
      console.error("Error changing password:", err);
      const errorMessage =
        err.message || "Đổi mật khẩu thất bại! Vui lòng thử lại.";
      Swal.fire({
        title: "Lỗi!",
        text: errorMessage,
        icon: "error",
        confirmButtonColor: "#e63757",
      });
      setError(errorMessage);
    }
  };

  const getAvatarUrl = (avatarFilename) => {
    if (!avatarFilename) {
      return "https://via.placeholder.com/150/5624d0/ffffff?text=AVATAR";
    }
    return `http://localhost:8080/uploads/avatars/${avatarFilename}`;
  };

  const renderField = (fieldKey, label, type = "text") => {
    const displayValue = userInfo[fieldKey];
    const formattedDisplayValue =
      fieldKey === "birthday" && displayValue
        ? new Date(displayValue).toLocaleDateString("vi-VN")
        : displayValue || "Chưa cập nhật";

    return (
      <div className="student-profile-detail-item">
        <strong>{label}:</strong>
        {editingField === fieldKey ? (
          <div className="student-profile-editable-field">
            <input
              type={type}
              value={editedValue}
              onChange={(e) => setEditedValue(e.target.value)}
              className="student-profile-modern-input-field student-profile-inline-input"
            />
            <button
              onClick={handleSaveEdit}
              className="student-profile-icon-btn student-profile-save-btn"
              title="Lưu thay đổi"
            >
              <i className="fas fa-check"></i>
            </button>
            <button
              onClick={handleCancelEdit}
              className="student-profile-icon-btn student-profile-cancel-btn"
              title="Hủy bỏ"
            >
              <i className="fas fa-times"></i>
            </button>
          </div>
        ) : (
          <div className="student-profile-display-field">
            <span>{formattedDisplayValue}</span>
            <button
              onClick={() => handleEditClick(fieldKey)}
              className="student-profile-icon-btn student-profile-edit-btn"
              title="Chỉnh sửa"
            >
              <i className="fas fa-pencil-alt"></i>
            </button>
          </div>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="student-profile-wrapper student-profile-loading-state">
        <div className="student-profile-loading-spinner">
          <i className="fas fa-spinner fa-spin fa-3x"></i>
          <p>Đang tải thông tin cá nhân của bạn...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="student-profile-wrapper">
      <header className="student-profile-hero">
        <div className="student-profile-hero-content">
          <h1 className="student-profile-hero-title">Thông tin Cá nhân</h1>
          <p className="student-profile-hero-subtitle">
            Quản lý và cập nhật hồ sơ cá nhân của bạn.
          </p>
        </div>
      </header>

      <div className="student-profile-container">
        <h1 className="student-profile-page-title">
          <i className="fas fa-user-circle"></i> Hồ sơ của tôi
        </h1>

        {error && <p className="student-profile-error-text">{error}</p>}
        {message && <p className="student-profile-success-text">{message}</p>}

        <div className="student-profile-section">
          <h3>Chi tiết cá nhân</h3>
          <div className="student-profile-avatar-upload-area">
            <img
              src={
                avatarFile
                  ? URL.createObjectURL(avatarFile)
                  : getAvatarUrl(userInfo.avatar)
              }
              alt="Avatar"
              className="student-profile-avatar-display"
            />
            <div className="student-profile-avatar-actions">
              <label
                htmlFor="avatar-file-input"
                className="student-profile-modern-action-btn student-profile-upload-avatar-btn"
              >
                <i className="fas fa-camera"></i> Chọn ảnh mới
              </label>
              <input
                id="avatar-file-input"
                type="file"
                accept="image/*"
                onChange={(e) => {
                  setAvatarFile(e.target.files[0]);
                  handleAvatarUpload(e.target.files[0]);
                }}
                style={{ display: "none" }}
              />
              {avatarFile && (
                <p className="student-profile-avatar-filename">
                  {avatarFile.name}
                </p>
              )}
              <h4 className="student-profile-user-name">
                {userInfo.name || "Đang tải..."}
              </h4>
            </div>
          </div>

          <div className="student-profile-details-grid">
            {renderField("name", "Họ và Tên")}
            {renderField("email", "Email", "email")}{" "}
            {/* Email is read-only in display but here for consistency */}
            {renderField("phone", "Số điện thoại", "tel")}
            {renderField("birthday", "Ngày sinh", "date")}
          </div>
          <p className="student-profile-field-note">
            <i className="fas fa-info-circle"></i> Nhấn vào biểu tượng bút chì
            để chỉnh sửa thông tin. Email không thể thay đổi.
          </p>

          <div className="student-profile-action-buttons">
            <button
              type="button"
              className="student-profile-modern-action-btn student-profile-change-password-btn"
              onClick={openChangePasswordModal}
            >
              <i className="fas fa-key"></i> Đổi mật khẩu
            </button>
          </div>
        </div>
      </div>

      {/* Change Password Modal */}
      {showChangePasswordModal && (
        <div className="student-profile-modal-overlay">
          <div className="student-profile-modal-content">
            <button
              className="student-profile-modal-close-btn"
              onClick={closeChangePasswordModal}
            >
              &times;
            </button>
            <h3>
              <i className="fas fa-lock"></i> Đổi mật khẩu
            </h3>
            {error && <p className="student-profile-error-text">{error}</p>}
            {message && (
              <p className="student-profile-success-text">{message}</p>
            )}
            <form
              onSubmit={handleChangePasswordSubmit}
              className="student-profile-modern-auth-form"
            >
              <input
                type="password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="Mật khẩu cũ"
                className="student-profile-modern-input-field"
                required
              />
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Mật khẩu mới"
                className="student-profile-modern-input-field"
                required
              />
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Xác nhận mật khẩu mới"
                className="student-profile-modern-input-field"
                required
              />
              <button
                type="submit"
                className="student-profile-modern-action-btn student-profile-confirm-password-btn"
              >
                <i className="fas fa-save"></i> Cập nhật mật khẩu
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
