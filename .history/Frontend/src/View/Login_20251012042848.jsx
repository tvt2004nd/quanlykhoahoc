import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams, useLocation } from "react-router-dom";
import "./Login.css";

// Component chào mừng (bên phải)
const WelcomeBackSection = () => (
  <div className="welcome-section">
    <h2 className="welcome-text">Chào mừng trở lại!</h2>
    <p className="welcome-subtext">Chúng tôi rất vui khi thấy bạn quay lại.</p>
  </div>
);

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  // ===== STATE =====
  const [email, setEmail] = useState(localStorage.getItem("email") || "");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  // showForgot: true => hiển thị phần Quên/Đặt lại mật khẩu
  //            false => hiển thị phần Đăng nhập
  const [showForgot, setShowForgot] = useState(false);
  const [token, setToken] = useState(""); // Lưu token từ URL

  // ===== Helper reset form (chỉ reset các trường input và thông báo) =====
  const resetFormState = (keepEmail = false) => {
    if (!keepEmail) {
      setEmail("");
      localStorage.removeItem("email");
    }
    setPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setError(""); // Đảm bảo lỗi được xóa
    setMessage(""); // Đảm bảo thông báo được xóa
  };

  // ======================================
  // 🔹 useEffect: xử lý token từ URL và chuyển trạng thái form
  // ======================================
  useEffect(() => {
    const urlToken = searchParams.get("token");

    if (urlToken) {
      // Trường hợp 1: Có token trong URL (người dùng vừa click link reset)
      setToken(urlToken);
      setShowForgot(true); // Chắc chắn hiển thị form đặt lại
      resetFormState(true); // Reset input fields, giữ email nếu có
      setMessage("Vui lòng đặt lại mật khẩu của bạn.");
    } else {
      // Trường hợp 2: Không có token trong URL
      // Nếu đang ở trạng thái 'quên mật khẩu' (showForgot=true)
      // VÀ KHÔNG phải là đang đợi email reset (message không chứa "Đã gửi liên kết...")
      // Thì reset về form đăng nhập
      if (showForgot && !message.includes("Đã gửi liên kết đặt lại mật khẩu")) {
        setShowForgot(false);
        setToken(""); // Xóa token cũ
        resetFormState(true); // Reset input, giữ email
      } else if (!showForgot && location.pathname === "/login") {
        // Nếu đang ở trang /login và không trong luồng quên mật khẩu, đảm bảo form sạch
        // resetFormState(false); // Có thể reset email luôn nếu muốn form đăng nhập hoàn toàn trống
      }
    }

    // Cleanup khi rời khỏi trang login/register
    return () => {
      // Chỉ reset hoàn toàn state khi rời khỏi trang /login hoặc /register
      // VÀ không có token trong URL (để tránh xóa state khi đang ở bước reset password)
      if (
        location.pathname !== "/login" &&
        location.pathname !== "/register" &&
        !searchParams.get("token")
      ) {
        resetFormState(false);
        setShowForgot(false);
        setToken("");
      }
    };
  }, [searchParams, location.pathname, showForgot, message]); // Thêm message vào dependency

  // ======================================
  // 🔹 Xử lý đăng nhập
  // ======================================
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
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

      // Lưu thông tin vào localStorage
      localStorage.setItem("token", data.token);
      localStorage.setItem("email", data.email);
      localStorage.setItem("roles", JSON.stringify(data.roles));

      setMessage("Đăng nhập thành công! Đang chuyển hướng...");

      // Chuyển hướng theo vai trò
      setTimeout(() => {
        const roles = data.roles.map((r) => r.authority);
        if (roles.includes("ROLE_ADMIN")) {
          navigate("/admin/dashboard", { replace: true });
        } else if (roles.includes("ROLE_TEACHER")) {
          navigate("/teacher/dashboard", { replace: true });
        } else {
          navigate("/student", { replace: true });
        }
      }, 800);
    } catch (err) {
      setPassword("");
      setError(err.message);
    }
  };

  // ======================================
  // 🔹 Gửi yêu cầu quên mật khẩu
  // ======================================
  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!email) {
      return setError("Vui lòng nhập Email để đặt lại mật khẩu.");
    }

    try {
      const response = await fetch("http://localhost:8080/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        // Backend trả về lỗi qua trường 'error'
        throw new Error(errorData.error || "Không thể gửi email đặt lại.");
      }

      setMessage("Đã gửi liên kết đặt lại mật khẩu đến Email của bạn!");
      // Sau khi gửi thành công, chuyển về form Đăng nhập
      // Nhưng giữ lại email và hiển thị thông báo
      setShowForgot(false); // Chuyển về trạng thái form đăng nhập
      setToken(""); // Đảm bảo không có token nào đang active
      // resetFormState(true); // Không cần reset ở đây vì chỉ hiển thị message
    } catch (err) {
      setError(err.message);
    }
  };

  // ======================================
  // 🔹 Đặt lại mật khẩu (khi có token)
  // ======================================
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!newPassword || !confirmPassword) {
      return setError("Vui lòng nhập đầy đủ Mật khẩu mới và Xác nhận.");
    }
    if (newPassword !== confirmPassword) {
      return setError("Mật khẩu xác nhận không khớp.");
    }
    if (newPassword.length < 6) {
      return setError("Mật khẩu phải có ít nhất 6 ký tự.");
    }

    try {
      const response = await fetch("http://localhost:8080/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        // Backend trả về lỗi qua trường 'error'
        throw new Error(
          errorData.error || "Mã token không hợp lệ hoặc đã hết hạn."
        );
      }

      setMessage(
        "Đặt lại mật khẩu thành công! Đang quay về trang đăng nhập..."
      );
      setTimeout(() => {
        resetFormState(false); // Reset tất cả bao gồm email
        setShowForgot(false); // Chuyển về trạng thái form đăng nhập
        setToken(""); // Xóa token
        navigate("/login", { replace: true }); // Chuyển hướng để xóa token khỏi URL
      }, 1500);
    } catch (err) {
      setError(err.message);
    }
  };

  // ======================================
  // 🔹 Giao diện
  // ======================================
  return (
    <div className="modern-split-container">
      <div className="form-pane">
        {/* Luôn hiển thị error/message ở đây */}
        {error && <p className="error-text">{error}</p>}
        {message && <p className="success-text">{message}</p>}

        {/* ========== FORM LOGIN ========== */}
        {!showForgot ? (
          <>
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

              <button type="submit" className="modern-action-btn">
                Đăng nhập
              </button>
            </form>

            <div className="form-footer-links">
              <p>
                Chưa có tài khoản?{" "}
                <span
                  className="modern-link"
                  onClick={() => {
                    resetFormState(false); // Reset hết nếu sang đăng ký
                    setShowForgot(false);
                    setToken("");
                    navigate("/register");
                  }}
                >
                  Đăng ký
                </span>
              </p>
              <p>
                <span
                  className="modern-link"
                  onClick={() => {
                    // Khi click quên mật khẩu, hiển thị khu vực quên/đặt lại
                    setShowForgot(true);
                    setToken(""); // Đảm bảo không có token đang active
                    resetFormState(true); // Giữ email nếu có, xóa các trường mật khẩu cũ
                  }}
                >
                  Quên mật khẩu?
                </span>
              </p>
            </div>
          </>
        ) : token ? (
          /* ========== FORM RESET PASSWORD (có token) ========== */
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

              <button type="submit" className="modern-action-btn">
                Đặt lại mật khẩu
              </button>
            </form>
            <div className="form-footer-links">
              <span
                className="modern-link"
                onClick={() => {
                  setShowForgot(false); // Quay về form Đăng nhập
                  setToken(""); // Xóa token
                  resetFormState(true); // Giữ email, xóa các trường mật khẩu mới
                  navigate("/login"); // Xóa token khỏi URL
                }}
              >
                Quay lại Đăng nhập
              </span>
            </div>
          </>
        ) : (
          /* ========== FORM QUÊN MẬT KHẨU (chưa có token) ========== */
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

              <button type="submit" className="modern-action-btn">
                Gửi liên kết đặt lại
              </button>
            </form>
            <div className="form-footer-links">
              <span
                className="modern-link"
                onClick={() => {
                  setShowForgot(false); // Quay về form Đăng nhập
                  setToken(""); // Đảm bảo không có token
                  resetFormState(true); // Giữ email, xóa error/message
                }}
              >
                Quay lại Đăng nhập
              </span>
            </div>
          </>
        )}
      </div>

      <WelcomeBackSection />
    </div>
  );
}
