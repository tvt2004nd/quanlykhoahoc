import React, { useState, useEffect, useRef } from "react";
import { apiFetch } from "../../../utils/api";
import "./Profile.css"; // Ensure this imports the renamed CSS file

export default function Profile() {
  const [userInfo, setUserInfo] = useState({
    id: null,
    name: "",
    email: "",
    phone: "",
    birthday: "",
    avatar: "",
  });

  const [editInfo, setEditInfo] = useState({
    name: "",
    phone: "",
    birthday: "",
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const avatarFileInputRef = useRef(null);

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [isEditingName, setIsEditingName] = useState(false);
  const [isEditingPhone, setIsEditingPhone] = useState(false);
  const [isEditingBirthday, setIsEditingBirthday] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);

  useEffect(() => {
    fetchUserProfile();
  }, []);

  useEffect(() => {
    const originalName = userInfo.name;
    const originalPhone = userInfo.phone;
    const originalBirthday = userInfo.birthday;

    const currentName = editInfo.name;
    const currentPhone = editInfo.phone;
    const currentBirthday = editInfo.birthday;

    if (
      currentName !== originalName ||
      currentPhone !== originalPhone ||
      currentBirthday !== originalBirthday ||
      avatarFile !== null
    ) {
      setHasChanges(true);
    } else {
      setHasChanges(false);
    }
  }, [editInfo, avatarFile, userInfo]);

  const fetchUserProfile = async () => {
    try {
      const data = await apiFetch("/student/profile");
      const rawBirthday = data.birthday;
      let formattedBirthdayForInput = "";

      if (rawBirthday) {
        // Kiểm tra nếu rawBirthday đã ở định dạng 'YYYY-MM-DD'
        if (rawBirthday.length === 10 && rawBirthday.includes("-")) {
          formattedBirthdayForInput = rawBirthday;
        } else {
          // Nếu là ISO string (e.g., "2023-10-20T00:00:00.000Z")
          // Tạo Date object, sau đó lấy các thành phần ngày theo múi giờ địa phương
          const dateObj = new Date(rawBirthday);
          const year = dateObj.getFullYear();
          const month = (dateObj.getMonth() + 1).toString().padStart(2, "0");
          const day = dateObj.getDate().toString().padStart(2, "0");
          formattedBirthdayForInput = `${year}-${month}-${day}`;
        }
      }

      setUserInfo({
        id: data.id,
        name: data.name,
        email: data.email,
        phone: data.phone || "",
        birthday: formattedBirthdayForInput, // Lưu định dạng 'YYYY-MM-DD'
        avatar: data.avatar || "",
      });
      setEditInfo({
        name: data.name,
        phone: data.phone || "",
        birthday: formattedBirthdayForInput, // Gán cho editInfo cũng định dạng này
      });
      setError("");
      setMessage("");
    } catch (err) {
      console.error("Error fetching user profile:", err);
      setError(err.message || "Không thể tải thông tin hồ sơ.");
      setMessage("");
    }
  };

  const openChangePasswordModal = () => {
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setMessage(""); // Clear messages before opening
    setError(""); // Clear errors before opening
    setShowChangePasswordModal(true);
  };

  const closeChangePasswordModal = () => {
    setShowChangePasswordModal(false);
    setMessage(""); // Clear messages on close
    setError(""); // Clear errors on close
  };

  const handleEditInfoChange = (e) => {
    const { name, value } = e.target;
    setEditInfo({ ...editInfo, [name]: value });
  };

  const handleAvatarFileChange = (e) => {
    setAvatarFile(e.target.files[0]);
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!userInfo.id) {
      setError("Không thể cập nhật: Không có ID người dùng.");
      return;
    }

    const formData = new FormData();
    formData.append("name", editInfo.name);
    formData.append("phone", editInfo.phone);
    formData.append("birthday", editInfo.birthday);
    if (avatarFile) {
      formData.append("avatarFile", avatarFile);
    }

    try {
      const response = await apiFetch(
        `/student/update/${userInfo.id}/profile`,
        {
          method: "PUT",
          body: formData,
        }
      );
      setMessage(response || "Cập nhật hồ sơ thành công!");
      setError("");
      setAvatarFile(null);
      setIsEditingName(false);
      setIsEditingPhone(false);
      setIsEditingBirthday(false);
      await fetchUserProfile(); // Re-fetch profile to display updated info and new avatar
    } catch (err) {
      console.error("Error updating profile:", err);
      setError(err.message || "Cập nhật thông tin thất bại!");
      setMessage("");
    }
  };

  const handleChangePasswordSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!userInfo.id) {
      setError("Không thể đổi mật khẩu: Không có ID người dùng.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Mật khẩu mới và xác nhận mật khẩu không khớp!");
      return;
    }
    if (!oldPassword || !newPassword || !confirmPassword) {
      setError("Vui lòng điền đầy đủ các trường mật khẩu.");
      return;
    }
    if (newPassword.length < 6) {
      setError("Mật khẩu mới phải có ít nhất 6 ký tự.");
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
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: params.toString(),
        }
      );
      setMessage(response || "Đổi mật khẩu thành công!");
      setError("");
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      closeChangePasswordModal();
      await fetchUserProfile(); // Re-fetch user profile (optional, as password change doesn't alter displayed profile info directly, but good for consistency)
    } catch (err) {
      console.error("Error changing password:", err);
      setError(err.message || "Đổi mật khẩu thất bại!");
      setMessage("");
    }
  };

  const getAvatarUrl = (avatarFilename) => {
    if (!avatarFilename) {
      return "https://via.placeholder.com/150/007bff/ffffff?text=HV";
    }
    return `http://localhost:8080/uploads/${avatarFilename}`;
  };

  const handleAvatarClick = () => {
    avatarFileInputRef.current.click();
  };

  return (
    <div className="ptit-main-content-area-profile">
      <h1 className="ptit-page-title">👤 Quản lý Thông tin Cá nhân</h1>

      {/* Global Messages (for profile update) */}
      {!showChangePasswordModal && error && (
        <p className="ptit-status-message ptit-error-text">{error}</p>
      )}
      {!showChangePasswordModal && message && (
        <p className="ptit-status-message ptit-success-text">{message}</p>
      )}

      <div className="ptit-profile-section">
        <h3>Thông tin cá nhân</h3>
        <div className="ptit-avatar-upload-section">
          <div className="ptit-avatar-wrapper" onClick={handleAvatarClick}>
            <img
              src={
                avatarFile
                  ? URL.createObjectURL(avatarFile)
                  : getAvatarUrl(userInfo.avatar)
              }
              alt="Avatar"
              className="ptit-profile-avatar"
            />
            <div className="ptit-edit-avatar-overlay">
              <span role="img" aria-label="camera" style={{ fontSize: "2em" }}>
                &#128247;
              </span>
            </div>
          </div>
          <input
            type="file"
            ref={avatarFileInputRef}
            style={{ display: "none" }}
            accept="image/*"
            onChange={handleAvatarFileChange}
          />
        </div>

        <form onSubmit={handleUpdateProfile} className="ptit-profile-edit-form">
          <div className="ptit-profile-field">
            <strong>Tên:</strong>
            {isEditingName ? (
              <input
                type="text"
                name="name"
                value={editInfo.name}
                onChange={handleEditInfoChange}
                className="ptit-edit-input-field"
                required
              />
            ) : (
              <span>{userInfo.name || "Chưa cập nhật"}</span>
            )}
            <button
              type="button"
              className="ptit-edit-icon-btn"
              onClick={() => setIsEditingName(!isEditingName)}
            >
              {isEditingName ? (
                <span role="img" aria-label="cancel">
                  &#x2716;
                </span>
              ) : (
                <span role="img" aria-label="edit">
                  &#x270F;&#xFE0F;
                </span>
              )}
            </button>
          </div>

          <div className="ptit-profile-field">
            <strong>Email:</strong>
            <span>{userInfo.email}</span>
          </div>

          <div className="ptit-profile-field">
            <strong>Số điện thoại:</strong>
            {isEditingPhone ? (
              <input
                type="text"
                name="phone"
                value={editInfo.phone}
                onChange={handleEditInfoChange}
                className="ptit-edit-input-field"
              />
            ) : (
              <span>{userInfo.phone || "Chưa cập nhật"}</span>
            )}
            <button
              type="button"
              className="ptit-edit-icon-btn"
              onClick={() => setIsEditingPhone(!isEditingPhone)}
            >
              {isEditingPhone ? (
                <span role="img" aria-label="cancel">
                  &#x2716;
                </span>
              ) : (
                <span role="img" aria-label="edit">
                  &#x270F;&#xFE0F;
                </span>
              )}
            </button>
          </div>

          <div className="ptit-profile-field">
            <strong>Ngày sinh:</strong>
            {isEditingBirthday ? (
              <input
                type="date"
                name="birthday"
                value={editInfo.birthday}
                onChange={handleEditInfoChange}
                className="ptit-edit-input-field"
              />
            ) : (
              <span>
                {userInfo.birthday
                  ? new Date(userInfo.birthday).toLocaleDateString("vi-VN")
                  : "Chưa cập nhật"}
              </span>
            )}
            <button
              type="button"
              className="ptit-edit-icon-btn"
              onClick={() => setIsEditingBirthday(!isEditingBirthday)}
            >
              {isEditingBirthday ? (
                <span role="img" aria-label="cancel">
                  &#x2716;
                </span>
              ) : (
                <span role="img" aria-label="edit">
                  &#x270F;&#xFE0F;
                </span>
              )}
            </button>
          </div>

          {hasChanges && (
            <button
              type="submit"
              className="ptit-modern-action-btn ptit-save-profile-btn"
            >
              <span role="img" aria-label="save">
                &#x1F4BE;
              </span>{" "}
              Lưu Thay Đổi
            </button>
          )}
        </form>

        <div style={{ marginTop: "30px", textAlign: "center" }}>
          <button
            type="button"
            className="ptit-modern-action-btn ptit-change-password-btn"
            onClick={openChangePasswordModal}
          >
            Đổi mật khẩu
          </button>
        </div>
      </div>

      {/* Change Password Modal */}
      {showChangePasswordModal && (
        <div className="ptit-modal-overlay">
          <div className="ptit-modal-content">
            <button
              className="ptit-modal-close-btn"
              onClick={closeChangePasswordModal}
            >
              &times;
            </button>
            <h3>Đổi mật khẩu</h3>
            {/* Messages specific to password change modal */}
            {error && (
              <p className="ptit-status-message ptit-error-text">{error}</p>
            )}
            {message && (
              <p className="ptit-status-message ptit-success-text">{message}</p>
            )}
            <form
              onSubmit={handleChangePasswordSubmit}
              className="ptit-modern-auth-form"
            >
              <div className="ptit-form-group">
                <label htmlFor="oldPassword">Mật khẩu cũ:</label>
                <input
                  type="password"
                  id="oldPassword"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  placeholder="Nhập mật khẩu cũ"
                  className="ptit-modern-input-field"
                  required
                />
              </div>
              <div className="ptit-form-group">
                <label htmlFor="newPassword">Mật khẩu mới:</label>
                <input
                  type="password"
                  id="newPassword"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Nhập mật khẩu mới"
                  className="ptit-modern-input-field"
                  required
                />
              </div>
              <div className="ptit-form-group">
                <label htmlFor="confirmPassword">Nhập lại mật khẩu mới:</label>
                <input
                  type="password"
                  id="confirmPassword"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Xác nhận mật khẩu mới"
                  className="ptit-modern-input-field"
                  required
                />
              </div>
              <button
                type="submit"
                className="ptit-modern-action-btn ptit-change-password-btn"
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
