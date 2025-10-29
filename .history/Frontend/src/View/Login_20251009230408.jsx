import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import "./Login.css";

// Component Chào mừng (bên phải)
const WelcomeBackSection = () => (
  <div className="welcome-section">
    <h2 className="welcome-text">Chào mừng trở lại!</h2>
    <p className="welcome-subtext">Chúng tôi rất vui khi thấy bạn quay lại.</p>
  </div>
);

// Lấy email đã lưu (nếu có) từ localStorage
const initialEmail = localStorage.getItem("email") || "";

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Đặt email ban đầu từ localStorage (nếu có)
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showForgot, setShowForgot] = useState(false);
  const [token, setToken] = useState("");

  // ======================================
  // Hàm Reset Form Logic
  // ======================================
  const resetLoginFields = (keepEmail = false) => {
    // Chỉ xóa email nếu keepEmail là false (khi thoát hẳn khỏi trang)
    if (!keepEmail) {
      setEmail("");
    }
    setPassword("");
    setError("");
    setMessage("");
    // Đảm bảo các trường Reset Password cũng được xóa
    setNewPassword("");
    setConfirmPassword("");
    setShowForgot(false);
    setToken("");
  };

  // ======================================
  // 1. Logic Reset khi UNMOUNT (Rời khỏi trang)
  // ======================================
  useEffect(() => {
    // Theo dõi URL cho token reset password
    const t = searchParams.get("token");
    if (t) {
      setToken(t);
      setShowForgot(true);
    }

    // Cleanup function: Reset form hoàn toàn khi rời khỏi component
    return () => {
      resetLoginFields(false); // Xóa tất cả, bao gồm email
      localStorage.removeItem("email"); // Đảm bảo email đã lưu cũng bị xóa
    };
  }, [searchParams]);

  // ======================================
  // 2. Logic Xử lý Logout/Đăng nhập thành công (Sau khi chuyển hướng)
  // ======================================
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      // ... (Phần logic fetch API giữ nguyên) ...
      const response = await fetch("http://localhost:8080/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || "Email hoặc mật khẩu không hợp lệ."
        );
      }

      const data = await response.json();

      // LƯU EMAIL và token
      localStorage.setItem("token", data.token);
      localStorage.setItem("email", data.email); // Giữ lại email đã đăng nhập
      localStorage.setItem("roles", JSON.stringify(data.roles));

      setMessage("Đăng nhập thành công! Đang chuyển hướng...");

      // Không cần reset ở đây, vì component sẽ bị unmount khi navigate
      setTimeout(() => {
        navigate("/admin/dashboard");
      }, 500);
    } catch (err) {
      // Nếu đăng nhập thất bại, chỉ xóa mật khẩu, giữ lại email để người dùng sửa
      setPassword("");
      setError(err.message);
    }
  };

  // ======================================
  // ĐẶT MỘT SỰ KIỆN GIẢ ĐỊNH LOGOUT TẠI ĐÂY
  // (Trong thực tế, sự kiện này sẽ nằm trong Dashboard/Header)
  // ======================================
  const simulateLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("roles");

    // GỌI HÀM RESET
    resetLoginFields(true); // Giữ lại email đã lưu

    // Hiển thị thông báo hoặc chuyển hướng đến /login
    setMessage("Bạn đã đăng xuất thành công.");
  };

  // ======================================
  // Các hàm Quên/Đặt lại mật khẩu giữ nguyên (hoặc gọi resetLoginFields)
  // ======================================

  const handleForgotPassword = async (e) => {
    // ... (Giữ nguyên) ...
    e.preventDefault();
    setError("");
    setMessage("");

    if (!email) return setError("Vui lòng nhập Email để đặt lại mật khẩu.");
    // ... (logic fetch API) ...
    try {
      const response = await fetch("http://localhost:8080/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || "Không thể gửi email đặt lại. Vui lòng thử lại."
        );
      }

      setMessage("Đã gửi liên kết đặt lại mật khẩu đến Email của bạn!");
    } catch (err) {
      setError(err.message);
    }
  };

  const handleResetPassword = async (e) => {
    // ... (Giữ nguyên, nhưng gọi resetLoginFields khi thành công) ...
    e.preventDefault();
    setError("");
    setMessage("");

    if (!newPassword || !confirmPassword)
      return setError("Vui lòng nhập đầy đủ Mật khẩu mới và Xác nhận.");
    if (newPassword !== confirmPassword)
      return setError("Mật khẩu xác nhận không khớp.");

    if (newPassword.length < 6)
      return setError("Mật khẩu phải có ít nhất 6 ký tự.");

    try {
      const response = await fetch("http://localhost:8080/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message ||
            "Đặt lại thất bại. Mã token có thể không hợp lệ hoặc đã hết hạn."
        );
      }

      setMessage(
        "Đặt lại mật khẩu thành công! Đang chuyển về trang đăng nhập..."
      );
      setTimeout(() => {
        // Sử dụng resetLoginFields để dọn dẹp form sau khi reset thành công
        resetLoginFields(true);
        navigate("/login");
      }, 2000);
    } catch (err) {
      setError(err.message);
    }
  };

  // ==========================
  // Render
  // ==========================
  return (
    <div className="modern-split-container">
      {/* KHU VỰC FORM */}
      <div className="form-pane">
        {/* Nút Logout giả định (Chỉ để test) */}
        {localStorage.getItem("token") && (
          <button
            onClick={simulateLogout}
            className="mode-button"
            style={{
              position: "absolute",
              top: "10px",
              right: "10px",
              background: "var(--primary-color)",
              color: "white",
            }}
          >
            Đăng xuất
          </button>
        )}

        {/* ... (Phần render Form giữ nguyên) ... */}
        {!showForgot ? (
          <>
            {/* Form Đăng nhập */}
            <h2 className="form-title">Đăng nhập</h2>
            <form onSubmit={handleLogin} className="modern-auth-form">
              <div className="input-group">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  required
                  className="modern-input-field"
                />
              </div>

              <div className="input-group">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mật khẩu"
                  required
                  className="modern-input-field"
                />
              </div>

              {error && <p className="error-text">{error}</p>}
              {message && <p className="success-text">{message}</p>}

              <button type="submit" className="modern-action-btn">
                Đăng nhập
              </button>
            </form>

            <div className="form-footer-links">
              <p>
                Chưa có tài khoản?{" "}
                <span
                  className="modern-link"
                  onClick={() => navigate("/register")}
                >
                  Đăng ký
                </span>
              </p>
              <p>
                <span
                  className="modern-link"
                  onClick={() => setShowForgot(true)}
                >
                  Quên mật khẩu?
                </span>
              </p>
            </div>
          </>
        ) : token ? (
          // Form Đặt lại mật khẩu
          // ... (Giữ nguyên) ...
          <>
            <h2 className="form-title">Đặt lại mật khẩu</h2>
            <form onSubmit={handleResetPassword} className="modern-auth-form">
              <div className="input-group">
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Mật khẩu mới"
                  required
                  className="modern-input-field"
                />
              </div>

              <div className="input-group">
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Xác nhận mật khẩu mới"
                  required
                  className="modern-input-field"
                />
              </div>

              {error && <p className="error-text">{error}</p>}
              {message && <p className="success-text">{message}</p>}

              <button type="submit" className="modern-action-btn">
                Đặt lại mật khẩu
              </button>
            </form>
            <div className="form-footer-links">
              <span
                className="modern-link"
                onClick={() => setShowForgot(false)}
              >
                Quay lại Đăng nhập
              </span>
            </div>
          </>
        ) : (
          // Form Quên mật khẩu (Gửi link)
          // ... (Giữ nguyên) ...
          <>
            <h2 className="form-title">Quên mật khẩu</h2>
            <form onSubmit={handleForgotPassword} className="modern-auth-form">
              <div className="input-group">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Nhập Email đã đăng ký"
                  required
                  className="modern-input-field"
                />
              </div>

              {error && <p className="error-text">{error}</p>}
              {message && <p className="success-text">{message}</p>}

              <button type="submit" className="modern-action-btn">
                Gửi liên kết đặt lại
              </button>
            </form>
            <div className="form-footer-links">
              <span
                className="modern-link"
                onClick={() => setShowForgot(false)}
              >
                Quay lại Đăng nhập
              </span>
            </div>
          </>
        )}
      </div>

      {/* KHU VỰC CHÀO MỪNG / ẢNH */}
      <WelcomeBackSection />
    </div>
  );
}
