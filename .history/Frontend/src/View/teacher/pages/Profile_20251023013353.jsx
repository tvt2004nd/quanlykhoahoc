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
    birthday: "",
    avatar: "",
    introduce: "",
  });
  // Dùng originalUserInfo để so sánh và để đảm bảo các giá trị không đổi vẫn được gửi đi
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
      setUserInfo(data);
      // Lưu trữ bản gốc để so sánh khi update.
      // Dữ liệu từ API fetch về là bản gốc luôn.
      setOriginalUserInfo(data);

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

    const formData = new FormData();
    let hasChangesToSave = false;

    // --- Xử lý User Payload ---
    // Tạo một đối tượng userPayload từ userInfo hiện tại (đã bao gồm các thay đổi)
    // Đảm bảo tất cả các trường mà backend mong đợi trong 'user' đều có mặt.
    const userPayload = {
      id: userInfo.id,
      name: userInfo.name, // Lấy tên đã được chỉnh sửa hoặc tên cũ
      phone: userInfo.phone, // Lấy số điện thoại đã được chỉnh sửa hoặc số cũ
      birthday: userInfo.birthday // Lấy ngày sinh đã được chỉnh sửa hoặc ngày sinh cũ
        ? new Date(userInfo.birthday).toISOString().split("T")[0] // Đảm bảo định dạng YYYY-MM-DD
        : null,
      // email không cần gửi vì nó là read-only và không được phép cập nhật
      // Các trường khác của User nếu có cũng nên được đưa vào đây
    };

    // Chuyển userPayload thành JSON Blob
    // Dòng này là đúng và cần thiết cho @RequestPart("user")
    formData.append(
      "user",
      new Blob([JSON.stringify(userPayload)], { type: "application/json" })
    );

    // --- Xử lý Introduce ---
    // Gửi introduce (ngay cả khi rỗng hoặc không thay đổi)
    formData.append("introduce", userInfo.introduce || "");

    // --- Xử lý Avatar File ---
    // Gửi avatar nếu có file mới được chọn
    if (avatarFile) {
      formData.append("avatarFile", avatarFile);
      hasChangesToSave = true; // Có thay đổi nếu có avatar file mới
    } else if (
      originalUserInfo.avatar &&
      !userInfo.avatar &&
      originalUserInfo.avatar !== DEFAULT_AVATAR
    ) {
      // Trường hợp người dùng xóa avatar (nếu có chức năng đó), cần xử lý riêng
      // Hiện tại không có chức năng xóa avatar rõ ràng, nên giữ lại avatar cũ nếu không có file mới
    }

    // Kiểm tra xem có bất kỳ thay đổi nào giữa userInfo hiện tại và originalUserInfo không
    // Cần so sánh từng trường một cách cẩn thận
    if (
      userPayload.name !== originalUserInfo.name ||
      userPayload.phone !== originalUserInfo.phone ||
      userPayload.birthday !==
        (originalUserInfo.birthday
          ? new Date(originalUserInfo.birthday).toISOString().split("T")[0]
          : null) ||
      userInfo.introduce !== originalUserInfo.introduce // So sánh cả trường introduce
    ) {
      hasChangesToSave = true;
    }

    if (!hasChangesToSave) {
      setMessage("Không có thay đổi nào để lưu.");
      setError("");
      return;
    }

    try {
      await apiFetch("/teacher/profile", {
        method: "PUT",
        body: formData,
        // *** QUAN TRỌNG: KHÔNG ĐẶT HEADERS Content-Type Ở ĐÂY CHO FORMDATA ***
        // Trình duyệt sẽ tự động xử lý header `multipart/form-data`
        // Nếu `apiFetch` tự động thêm `Content-Type: application/json` khi `body` là một đối tượng
        // THÌ CHÚNG TA CẦN ĐẢM BẢO `options.headers` KHÔNG GHI ĐÈ nó hoặc `apiFetch` đủ thông minh.
        // Với `FormData`, việc không đặt headers.set("Content-Type", "application/json");
        // trong `apiFetch` là cách tốt nhất.
        // Nếu bạn muốn ép buộc không có Content-Type nào khác, bạn có thể thử:
        // headers: { 'Content-Type': 'multipart/form-data' } // (Không nên làm, để trình duyệt tự xử lý)
        // hoặc headers: {} // Để xóa bất kỳ headers mặc định nào khác có thể được thêm bởi apiFetch nếu nó có logic đó.
        // Tôi đã để trống để `apiFetch` tự quản lý, dựa trên việc `apiFetch` của bạn sẽ được chỉnh sửa.
        // Nếu bạn không sửa api.js, việc này có thể vẫn là nguyên nhân gây lỗi.
        // Nếu api.js của bạn có dòng headers.set("Content-Type", "application/json"); khi body là object,
        // thì FormData vẫn sẽ bị lỗi.
        // => Vậy nên, cách tốt nhất là sửa api.js như đã đề xuất ở câu trả lời trước.
        // Nếu bạn TUYỆT ĐỐI không muốn sửa api.js, thì chúng ta phải thử một cách tiếp cận khác:
        // Đảm bảo requestBody KHÔNG BAO GIỜ là một 'object' thuần khi bạn gửi FormData.
        // Hiện tại, `formData` là `FormData` object, nên `apiFetch` sẽ không tự động thêm JSON header.
        // Vấn đề có thể nằm ở chỗ bạn có 2 lần gọi apiFetch trong hàm này, tôi sẽ xóa cái thứ 2.
      });

      setMessage("Cập nhật hồ sơ thành công!");
      setError("");
      await fetchProfileData(); // Tải lại dữ liệu để cập nhật trạng thái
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
    // Xóa lần gọi apiFetch thứ hai không cần thiết
    // try {
    //   await apiFetch("/teacher/profile", {
    //     method: "PUT",
    //     headers: {}, // IMPORTANT: Do NOT set Content-Type here, let browser handle FormData
    //     body: formData,
    //   });
    //   setMessage("Cập nhật hồ sơ thành công!");
    //   setError("");
    //   fetchProfileData();
    //   setIsEditing({
    //     name: false,
    //     phone: false,
    //     birthday: false,
    //     introduce: false,
    //   });
    //   setAvatarFile(null);
    // } catch (err) {
    //   console.error("Failed to update teacher profile:", err);
    //   setError(err.message || "Cập nhật hồ sơ thất bại.");
    //   setMessage("");
    // }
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
      // Vì backend sử dụng @RequestParam, chúng ta truyền qua URL params
      // Mã hóa các giá trị mật khẩu để tránh lỗi ký tự đặc biệt trong URL
      await apiFetch(
        `/teacher/change-password?oldPassword=${encodeURIComponent(
          oldPassword
        )}&newPassword=${encodeURIComponent(newPassword)}`,
        {
          method: "PUT",
          // Không cần headers Content-Type nếu không có body JSON
          // và không có body dạng form-urlencoded.
          // Trong trường hợp này, các tham số được truyền qua URL query.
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
