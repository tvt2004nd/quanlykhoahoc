import React, { useEffect, useState } from "react";
import "./Teachers.css"; // copy phần CSS bên dưới vào file này

export default function Teachers() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [showAdd, setShowAdd] = useState(false);
  const [adding, setAdding] = useState(false);

  // form states for adding teacher
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [birthday, setBirthday] = useState("");
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);

  // view detail
  const [detailUser, setDetailUser] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const API_BASE = "http://localhost:8080"; // đổi nếu cần

  // helper to get token if you use JWT
  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  useEffect(() => {
    fetchTeachers();
    // cleanup preview when unmount
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    };
    // eslint-disable-next-line
  }, []);

  async function fetchTeachers() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/admin/users`, {
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        credentials: "include",
      });
      if (!res.ok) {
        throw new Error(`Server responded ${res.status}`);
      }
      const data = await res.json();
      setTeachers(data || []);
    } catch (err) {
      console.error(err);
      setError("Không tải được danh sách giáo viên. Kiểm tra server/CORS.");
    } finally {
      setLoading(false);
    }
  }

  // handle avatar file selection + preview
  const onAvatarChange = (e) => {
    const file = e.target.files[0];
    setAvatarFile(file || null);
    if (file) {
      const previewUrl = URL.createObjectURL(file);
      setAvatarPreview(previewUrl);
    } else {
      setAvatarPreview(null);
    }
  };

  // submit add teacher (multipart/form-data)
  const handleAddTeacher = async (e) => {
    e.preventDefault();
    setError("");
    if (!name || !email || !password) {
      setError("Vui lòng nhập ít nhất tên, email và mật khẩu.");
      return;
    }

    setAdding(true);
    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("email", email);
      formData.append("password", password);
      formData.append("phone", phone);
      if (birthday) formData.append("birthday", birthday);
      if (avatarFile) formData.append("avatar", avatarFile);

      const res = await fetch(`${API_BASE}/admin/add/teacher`, {
        method: "POST",
        // IMPORTANT: Do not set Content-Type header when using FormData; browser will set boundary
        headers: {
          ...getAuthHeaders(),
        },
        body: formData,
        credentials: "include",
      });

      if (!res.ok) {
        // try parse error message
        let errText = `Thêm thất bại (${res.status})`;
        try {
          const rj = await res.json();
          if (rj && rj.error) errText = rj.error;
          else if (rj && typeof rj === "string") errText = rj;
        } catch (e) {
          const txt = await res.text();
          if (txt) errText = txt;
        }
        throw new Error(errText);
      }

      // success
      // backend may return JSON or plain text
      try {
        const json = await res.json();
        console.log("Add teacher response:", json);
      } catch (_) {
        // ignore if plain text
      }

      // reset form
      setName("");
      setEmail("");
      setPassword("");
      setPhone("");
      setBirthday("");
      setAvatarFile(null);
      if (avatarPreview) {
        URL.revokeObjectURL(avatarPreview);
        setAvatarPreview(null);
      }
      setShowAdd(false);
      // reload list
      await fetchTeachers();
      alert("Tạo tài khoản giáo viên thành công!");
    } catch (err) {
      console.error(err);
      setError(err.message || "Lỗi khi tạo tài khoản");
    } finally {
      setAdding(false);
    }
  };

  // delete teacher
  const handleDelete = async (id, name) => {
    const ok = window.confirm(
      `Bạn có chắc muốn xóa giáo viên "${name}" không?`
    );
    if (!ok) return;
    try {
      const res = await fetch(`${API_BASE}/admin/user/${id}`, {
        method: "DELETE",
        headers: {
          ...getAuthHeaders(),
        },
        credentials: "include",
      });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || `Xóa thất bại (${res.status})`);
      }
      alert("Xóa thành công");
      fetchTeachers();
    } catch (err) {
      console.error(err);
      alert("Lỗi khi xóa: " + (err.message || "unknown"));
    }
  };

  // view detail
  const handleView = async (id) => {
    setDetailLoading(true);
    setDetailUser(null);
    try {
      const res = await fetch(`${API_BASE}/admin/user/detail/${id}`, {
        headers: {
          ...getAuthHeaders(),
        },
        credentials: "include",
      });
      if (!res.ok) throw new Error(`Server ${res.status}`);
      const data = await res.json();
      setDetailUser(data);
    } catch (err) {
      console.error(err);
      alert("Không thể tải chi tiết người dùng.");
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div className="teachers-page">
      <div className="teachers-header">
        <h2>Quản lý Giáo viên</h2>
        <div className="teachers-actions">
          <button
            className="btn btn-primary"
            onClick={() => setShowAdd((s) => !s)}
          >
            {showAdd ? "Đóng" : "Thêm giáo viên"}
          </button>
          <button className="btn" onClick={fetchTeachers}>
            Tải lại
          </button>
        </div>
      </div>

      {error && <div className="alert error">{error}</div>}

      {showAdd && (
        <form className="add-form card" onSubmit={handleAddTeacher}>
          <h3>Thêm Giáo viên - Tạo tài khoản</h3>

          <div className="form-grid">
            <label>
              Họ và tên
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </label>

            <label>
              Email
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>

            <label>
              Mật khẩu
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>

            <label>
              Số điện thoại
              <input value={phone} onChange={(e) => setPhone(e.target.value)} />
            </label>

            <label>
              Ngày sinh
              <input
                type="date"
                value={birthday}
                onChange={(e) => setBirthday(e.target.value)}
              />
            </label>

            <label>
              Ảnh đại diện
              <input type="file" accept="image/*" onChange={onAvatarChange} />
            </label>

            <div className="avatar-preview">
              {avatarPreview ? (
                <img src={avatarPreview} alt="preview" />
              ) : (
                <div className="placeholder">Chưa có ảnh</div>
              )}
            </div>
          </div>

          <div className="form-actions">
            <button className="btn btn-primary" type="submit" disabled={adding}>
              {adding ? "Đang tạo..." : "Tạo tài khoản"}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => setShowAdd(false)}
            >
              Hủy
            </button>
          </div>
        </form>
      )}

      <div className="list card">
        <h4>Danh sách giáo viên ({teachers.length})</h4>

        {loading ? (
          <div>Đang tải...</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Ảnh</th>
                <th>Họ và tên</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {teachers.length === 0 ? (
                <tr>
                  <td colSpan="5">Không có giáo viên</td>
                </tr>
              ) : (
                teachers.map((t) => (
                  <tr key={t.id || t.email}>
                    <td className="avatar-td">
                      {t.avatar ? (
                        // If backend returns URL or base64 data; adjust accordingly.
                        <img
                          className="avatar"
                          src={
                            t.avatar.startsWith("http")
                              ? t.avatar
                              : `${API_BASE}/files/${t.avatar}`
                          }
                          alt={t.name}
                        />
                      ) : (
                        <div className="avatar-placeholder">
                          {(t.name || "?").slice(0, 1)}
                        </div>
                      )}
                    </td>
                    <td>{t.name}</td>
                    <td>{t.email}</td>
                    <td>{t.phone || "-"}</td>
                    <td>
                      <button
                        className="btn btn-sm"
                        onClick={() => handleView(t.id)}
                      >
                        Chi tiết
                      </button>
                      <button
                        className="btn btn-sm danger"
                        onClick={() => handleDelete(t.id, t.name)}
                      >
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Detail modal */}
      {detailUser && (
        <div className="modal-backdrop" onClick={() => setDetailUser(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Chi tiết giáo viên</h3>
            {detailLoading ? (
              <div>Đang tải...</div>
            ) : (
              <div className="detail-grid">
                <div className="detail-avatar">
                  {detailUser.avatar ? (
                    <img
                      src={
                        detailUser.avatar.startsWith("http")
                          ? detailUser.avatar
                          : `${API_BASE}/files/${detailUser.avatar}`
                      }
                      alt={detailUser.name}
                    />
                  ) : (
                    <div className="avatar-placeholder large">
                      {(detailUser.name || "?").slice(0, 1)}
                    </div>
                  )}
                </div>
                <div>
                  <p>
                    <strong>Họ tên:</strong> {detailUser.name}
                  </p>
                  <p>
                    <strong>Email:</strong> {detailUser.email}
                  </p>
                  <p>
                    <strong>Phone:</strong> {detailUser.phone || "-"}
                  </p>
                  <p>
                    <strong>Ngày sinh:</strong> {detailUser.birthday || "-"}
                  </p>
                  <p>
                    <strong>Roles:</strong>{" "}
                    {detailUser.roles ? JSON.stringify(detailUser.roles) : "-"}
                  </p>
                </div>
              </div>
            )}
            <div className="modal-actions">
              <button className="btn" onClick={() => setDetailUser(null)}>
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
