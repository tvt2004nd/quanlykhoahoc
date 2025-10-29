import React, { useState, useEffect } from "react";
import StudentSidebar from "../layouts/StudentSidebar.jsx"; // Adjust the path as needed
import axios from "axios"; // For making API calls

export default function Profile() {
  const [userInfo, setUserInfo] = useState({
    id: null, // Will be set after fetching
    name: "",
    email: "",
    phone: "",
    birthday: "",
    avatar: "", // To store the avatar filename/URL
  });
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [avatarFile, setAvatarFile] = useState(null); // For handling avatar file upload

  const API_BASE_URL = "http://localhost:8080/api"; // Adjust to your backend URL

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/student/profile`);
      const data = response.data;
      setUserInfo({
        id: data.id,
        name: data.name,
        email: data.email,
        phone: data.phone || "", // Handle null phone
        birthday: data.birthday
          ? new Date(data.birthday).toISOString().split("T")[0]
          : "", // Format date for input
        avatar: data.avatar || "", // Handle null avatar
      });
      setError("");
    } catch (err) {
      console.error("Error fetching user profile:", err);
      setError("Không thể tải thông tin hồ sơ.");
    }
  };

  const handleUpdateInfo = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!userInfo.id) {
      setError("Không thể cập nhật: Không có ID người dùng.");
      return;
    }

    const formData = new FormData();
    formData.append("name", userInfo.name);
    formData.append("email", userInfo.email); // Keep email as it might be used for identification on backend
    formData.append("phone", userInfo.phone);
    formData.append("birthday", userInfo.birthday); // Ensure birthday is in a format your backend expects (e.g., YYYY-MM-DD)
    if (avatarFile) {
      formData.append("avatarFile", avatarFile);
    }

    try {
      const response = await axios.put(
        `${API_BASE_URL}/update/${userInfo.id}/profile`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data", // Important for file uploads
          },
        }
      );
      setMessage(response.data);
      // Re-fetch profile to display updated info and new avatar
      fetchUserProfile();
    } catch (err) {
      console.error("Error updating profile:", err);
      setError(err.response?.data || "Cập nhật thông tin thất bại!");
    }
  };

  const handleChangePassword = async (e) => {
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
      // Example validation
      setError("Mật khẩu mới phải có ít nhất 6 ký tự.");
      return;
    }

    try {
      const response = await axios.post(
        `${API_BASE_URL}/student/${userInfo.id}/changePassword`,
        null, // No request body for POST with @RequestParam
        {
          params: {
            // Send parameters as query params
            oldPass: oldPassword,
            newPass: newPassword,
          },
        }
      );
      setMessage(response.data);
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      console.error("Error changing password:", err);
      setError(err.response?.data || "Đổi mật khẩu thất bại!");
    }
  };

  const handleAvatarChange = (e) => {
    setAvatarFile(e.target.files[0]);
  };

  // Helper to get image URL
  const getAvatarUrl = (avatarFilename) => {
    if (!avatarFilename) {
      return "https://via.placeholder.com/150"; // Default avatar
    }
    // Assuming your backend serves static files from a URL like /uploads/avatars/
    return `${API_BASE_URL}/uploads/avatars/${avatarFilename}`; // Adjust this path based on your file serving setup
  };

  return (
    <div className="student-content-with-sidebar">
      <StudentSidebar />
      <div className="main-content-area-profile">
        <h1 className="page-title">👤 Quản lý Thông tin Cá nhân</h1>

        {error && (
          <p
            className="error-text"
            style={{ color: "red", fontWeight: "bold" }}
          >
            {error}
          </p>
        )}
        {message && (
          <p
            className="success-text"
            style={{ color: "green", fontWeight: "bold" }}
          >
            {message}
          </p>
        )}

        {/* 1. Form Cập nhật thông tin */}
        <div className="profile-section">
          <h3>Thông tin cơ bản</h3>
          <form onSubmit={handleUpdateInfo} className="modern-auth-form">
            <div
              className="avatar-upload-section"
              style={{ textAlign: "center", marginBottom: "20px" }}
            >
              <img
                src={getAvatarUrl(userInfo.avatar)}
                alt="Avatar"
                className="profile-avatar"
                style={{
                  width: "150px",
                  height: "150px",
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "2px solid #ddd",
                }}
              />
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="modern-input-field"
                style={{
                  marginTop: "10px",
                  width: "auto",
                  display: "inline-block",
                }}
              />
            </div>

            <input
              type="text"
              value={userInfo.name}
              onChange={(e) =>
                setUserInfo({ ...userInfo, name: e.target.value })
              }
              placeholder="Họ và Tên"
              className="modern-input-field"
              required
            />
            <input
              type="email"
              value={userInfo.email}
              readOnly
              disabled
              className="modern-input-field"
              title="Email không thể thay đổi"
            />
            <input
              type="text"
              value={userInfo.phone}
              onChange={(e) =>
                setUserInfo({ ...userInfo, phone: e.target.value })
              }
              placeholder="Số điện thoại"
              className="modern-input-field"
            />
            <input
              type="date"
              value={userInfo.birthday}
              onChange={(e) =>
                setUserInfo({ ...userInfo, birthday: e.target.value })
              }
              className="modern-input-field"
            />
            <button
              type="submit"
              className="modern-action-btn"
              style={{ width: "200px" }}
            >
              Lưu Thay Đổi
            </button>
          </form>
        </div>

        {/* 2. Form Đổi mật khẩu */}
        <div className="profile-section" style={{ marginTop: "30px" }}>
          <h3>Đổi mật khẩu</h3>
          <form onSubmit={handleChangePassword} className="modern-auth-form">
            <input
              type="password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              placeholder="Mật khẩu cũ"
              className="modern-input-field"
              required
            />
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Mật khẩu mới"
              className="modern-input-field"
              required
            />
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Xác nhận mật khẩu mới"
              className="modern-input-field"
              required
            />
            <button
              type="submit"
              className="modern-action-btn"
              style={{ width: "200px", backgroundColor: "#dc3545" }}
            >
              Đổi Mật khẩu
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
