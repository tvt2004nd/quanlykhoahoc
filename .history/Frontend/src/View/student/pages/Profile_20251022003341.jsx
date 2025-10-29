import React, { useState, useEffect } from "react";
import { apiFetch } from "../../../utils/api"; // Adjust this path if api.js is elsewhere
import "./Profile.css"; // Import the new CSS file
import Swal from "sweetalert2"; // Import SweetAlert2

export default function Profile() {
  const [userInfo, setUserInfo] = useState({
    id: null,
    name: "",
    email: "",
    phone: "",
    birthday: "", // Will store YYYY-MM-DD string
    avatar: "",
  });
  // State for editing user info in modal
  const [editUserInfo, setEditUserInfo] = useState({
    name: "",
    phone: "",
    birthday: "",
  });
  const [avatarFile, setAvatarFile] = useState(null); // For handling new avatar file upload

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [showEditInfoModal, setShowEditInfoModal] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);

  // State cho loading
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    setLoading(true); // Bắt đầu loading
    try {
      const data = await apiFetch("/student/profile");
      setUserInfo({
        id: data.id,
        name: data.name,
        email: data.email,
        phone: data.phone || "",
        // Format Date object to "YYYY-MM-DD" string for input[type="date"]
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
      setLoading(false); // Kết thúc loading
    }
  };

  const openEditInfoModal = () => {
    // Populate modal's state with current user info
    setEditUserInfo({
      name: userInfo.name,
      phone: userInfo.phone,
      birthday: userInfo.birthday,
    });
    setAvatarFile(null); // Clear previous file selection
    setMessage(""); // Clear messages when opening modal
    setError("");
    setShowEditInfoModal(true);
  };

  const closeEditInfoModal = () => {
    setShowEditInfoModal(false);
    setMessage(""); // Clear messages on close
    setError("");
  };

  const openChangePasswordModal = () => {
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setMessage(""); // Clear messages when opening modal
    setError("");
    setShowChangePasswordModal(true);
  };

  const closeChangePasswordModal = () => {
    setShowChangePasswordModal(false);
    setMessage(""); // Clear messages on close
    setError("");
  };

  const handleEditInfoChange = (e) => {
    const { name, value } = e.target;
    setEditUserInfo({ ...editUserInfo, [name]: value });
  };

  const handleAvatarFileChange = (e) => {
    setAvatarFile(e.target.files[0]);
  };

  const handleUpdateInfoSubmit = async (e) => {
    e.preventDefault();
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

    const formData = new FormData();
    formData.append("name", editUserInfo.name);
    formData.append("phone", editUserInfo.phone);
    formData.append("birthday", editUserInfo.birthday);
    if (avatarFile) {
      formData.append("avatarFile", avatarFile);
    }

    try {
      const response = await apiFetch(`/update/${userInfo.id}/profile`, {
        method: "PUT",
        body: formData,
      });
      Swal.fire({
        title: "Thành công!",
        text: response || "Cập nhật thông tin thành công!",
        icon: "success",
        confirmButtonColor: "#5624d0",
      });
      fetchUserProfile(); // Re-fetch profile to display updated info and new avatar
      closeEditInfoModal(); // Close modal on success
    } catch (err) {
      console.error("Error updating profile:", err);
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
      closeChangePasswordModal(); // Close modal on success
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
      return "https://via.placeholder.com/150/5624d0/ffffff?text=AVATAR"; // Default placeholder if no avatar, using main brand color
    }
    // Assuming your backend serves static files from a URL like /uploads/avatars/
    return `http://localhost:8080/uploads/avatars/${avatarFilename}`;
  };

  if (loading) {
    return (
      <div className="profile-wrapper profile-loading-state">
        <div className="profile-loading-spinner">
          <i className="fas fa-spinner fa-spin fa-3x"></i>
          <p>Đang tải thông tin cá nhân của bạn...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-wrapper">
      <header className="profile-hero">
        <div className="profile-hero-content">
          <h1 className="profile-hero-title">Thông tin Cá nhân</h1>
          <p className="profile-hero-subtitle">
            Quản lý và cập nhật hồ sơ cá nhân của bạn.
          </p>
        </div>
      </header>

      <div className="profile-container">
        <h1 className="profile-page-title">
          <i className="fas fa-user-circle"></i> Hồ sơ của tôi
        </h1>

        {error && <p className="error-text">{error}</p>}
        {message && <p className="success-text">{message}</p>}

        <div className="profile-section">
          <h3>Chi tiết cá nhân</h3>
          <div className="profile-avatar-display-section">
            <img
              src={getAvatarUrl(userInfo.avatar)}
              alt="Avatar"
              className="profile-avatar-display"
            />
            <h4 className="profile-user-name">
              {userInfo.name || "Đang tải..."}
            </h4>
          </div>
          <div className="profile-details-grid">
            <p>
              <strong>Email:</strong> {userInfo.email}
            </p>
            <p>
              <strong>Số điện thoại:</strong>{" "}
              {userInfo.phone || "Chưa cập nhật"}
            </p>
            <p>
              <strong>Ngày sinh:</strong>{" "}
              {userInfo.birthday
                ? new Date(userInfo.birthday).toLocaleDateString("vi-VN")
                : "Chưa cập nhật"}
            </p>
          </div>

          <div className="profile-action-buttons">
            <button
              type="button"
              className="profile-modern-action-btn"
              onClick={openEditInfoModal}
            >
              Cập nhật thông tin
            </button>
            <button
              type="button"
              className="profile-modern-action-btn profile-change-password-btn"
              onClick={openChangePasswordModal}
            >
              Đổi mật khẩu
            </button>
          </div>
        </div>
      </div>

      {/* Edit Info Modal */}
      {showEditInfoModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button className="modal-close-btn" onClick={closeEditInfoModal}>
              &times;
            </button>
            <h3>Cập nhật thông tin</h3>
            {error && <p className="error-text">{error}</p>}
            {message && <p className="success-text">{message}</p>}
            <form
              onSubmit={handleUpdateInfoSubmit}
              className="profile-modern-auth-form"
            >
              <div className="profile-avatar-edit-section">
                <img
                  src={
                    avatarFile
                      ? URL.createObjectURL(avatarFile)
                      : getAvatarUrl(userInfo.avatar)
                  }
                  alt="Avatar Preview"
                  className="profile-modal-avatar-preview"
                />
                <div className="profile-modal-file-input-wrapper">
                  <label htmlFor="avatar-upload">Chọn ảnh đại diện mới</label>
                  <input
                    id="avatar-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarFileChange}
                  />
                  {avatarFile && (
                    <p style={{ fontSize: "0.9em", color: "#666" }}>
                      Đã chọn: {avatarFile.name}
                    </p>
                  )}
                </div>
              </div>
              <input
                type="text"
                name="name"
                value={editUserInfo.name}
                onChange={handleEditInfoChange}
                placeholder="Họ và Tên"
                className="profile-modern-input-field"
                required
              />
              <input
                type="text"
                name="phone"
                value={editUserInfo.phone}
                onChange={handleEditInfoChange}
                placeholder="Số điện thoại"
                className="profile-modern-input-field"
              />
              <input
                type="date"
                name="birthday"
                value={editUserInfo.birthday}
                onChange={handleEditInfoChange}
                className="profile-modern-input-field"
              />
              <button type="submit" className="profile-modern-action-btn">
                Lưu Thay Đổi
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {showChangePasswordModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button
              className="modal-close-btn"
              onClick={closeChangePasswordModal}
            >
              &times;
            </button>
            <h3>Đổi mật khẩu</h3>
            {error && <p className="error-text">{error}</p>}
            {message && <p className="success-text">{message}</p>}
            <form
              onSubmit={handleChangePasswordSubmit}
              className="profile-modern-auth-form"
            >
              <input
                type="password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="Mật khẩu cũ"
                className="profile-modern-input-field"
                required
              />
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Mật khẩu mới"
                className="profile-modern-input-field"
                required
              />
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Xác nhận mật khẩu mới"
                className="profile-modern-input-field"
                required
              />
              <button
                type="submit"
                className="profile-modern-action-btn profile-change-password-btn"
              >
                Đổi Mật khẩu
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
