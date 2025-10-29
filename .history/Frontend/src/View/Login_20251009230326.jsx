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

// Bỏ việc lấy email từ localStorage lúc khởi tạo
// const initialEmail = localStorage.getItem("email") || ""; // Dòng này bị loại bỏ

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Khởi tạo email là chuỗi rỗng ("") để form sạch sẽ
  const [email, setEmail] = useState("");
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
  // Hàm này giờ chỉ còn dùng để dọn dẹp nội bộ (hoặc khi reset password thành công)
  const resetLoginFields = () => {
    setEmail(""); // Luôn xóa email
    setPassword("");
    setError("");
    setMessage("");
    setNewPassword("");
    setConfirmPassword("");
    setShowForgot(false);
    setToken("");
  };

  // ======================================
  // Logic Reset khi UNMOUNT (Rời khỏi trang)
  // ======================================
  useEffect(() => {
    // 1. Logic theo dõi URL cho token reset password
    const t = searchParams.get("token");
    if (t) {
      setToken(t);
      setShowForgot(true);
    }

    // 2. Cleanup function: Reset form hoàn toàn khi rời khỏi component
    // Mục đích: Nếu người dùng đi đến trang Register, rồi quay lại Login, form vẫn sạch.
    return () => {
      // Dọn dẹp state
      // KHÔNG CẦN GỌI resetLoginFields(false) VÌ NÓ KHÔNG CÒN TỒN TẠI
      setEmail("");
      setPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setError("");
      setMessage("");
      setShowForgot(false);
      setToken("");

      // Xóa email đã lưu để đảm bảo lần sau khởi động không bị điền lại
      localStorage.removeItem("email");
    };
  }, [searchParams]);

  // ======================================
  // Logic Xử lý Đăng nhập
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

      // Vẫn lưu email đã đăng nhập để dùng cho logic "giữ lại email khi đăng xuất"
      // (thường được thực hiện ở component Dashboard hoặc Header, không phải ở đây)
      localStorage.setItem("token", data.token);
      localStorage.setItem("email", data.email);
      localStorage.setItem("roles", JSON.stringify(data.roles));

      setMessage("Đăng nhập thành công! Đang chuyển hướng...");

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
  // Xử lý LOGOUT (Giả định nằm ở đây)
  // ======================================
  const simulateLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("roles");

    // GỌI HÀM RESET để form trở về trạng thái sạch sẽ
    resetLoginFields();

    // Hiển thị thông báo
    setMessage("Bạn đã đăng xuất thành công.");
  };

  // ======================================
  // Xử lý Đặt lại mật khẩu (Sử dụng resetLoginFields khi thành công)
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
    // ... (Giữ nguyên) ...
    e.preventDefault();
    setError("");
    setMessage("");
    // ... (logic kiểm tra password) ...

    try {
      // ... (logic fetch API) ...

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
        resetLoginFields();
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
            className="mode-button modern-action-btn"
            style={{
              position: "absolute",
              top: "10px",
              right: "10px",
              width: "150px",
              padding: "10px 15px",
              marginTop: "0",
              fontSize: "16px",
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
              {/* ... (các trường khác và footer) ... */}

              {/* Trường Mật khẩu */}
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
