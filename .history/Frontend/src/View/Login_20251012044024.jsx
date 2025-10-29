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

  const [showForgot, setShowForgot] = useState(false);
  const [token, setToken] = useState("");
  const [isLoading, setIsLoading] = useState(false); // Added loading state

  // ===== Helper reset form (chỉ reset các trường input và thông báo) =====
  const resetFormState = (keepEmail = false) => {
    if (!keepEmail) {
      setEmail("");
      localStorage.removeItem("email");
    }
    setPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setError("");
    setMessage("");
  };

  // ======================================
  // 🔹 useEffect: xử lý token từ URL và chuyển trạng thái form
  // ======================================
  useEffect(() => {
    const urlToken = searchParams.get("token");

    if (urlToken) {
      setToken(urlToken);
      setShowForgot(true); // Always show forgot/reset when token is present
      resetFormState(true); // Keep email, clear passwords
      setMessage("Vui lòng đặt lại mật khẩu của bạn.");
    } else {
      // If there's no token in URL, and we were in reset mode
      // AND we are not displaying a success message for sending reset email
      // then switch back to login.
      if (showForgot && !message.includes("Đã gửi liên kết đặt lại mật khẩu")) {
        setShowForgot(false);
        setToken("");
        // Optionally reset email if user wasn't interacting with login form
        // resetFormState(false);
      }
    }

    // Cleanup when leaving /login or /register without a token
    return () => {
      if (
        (location.pathname !== "/login" && location.pathname !== "/register") ||
        !searchParams.get("token") // If navigating away OR no token in URL
      ) {
        resetFormState(false);
        setShowForgot(false);
        setToken("");
      }
    };
  }, [searchParams, location.pathname, showForgot, message]);

  // ======================================
  // 🔹 Xử lý đăng nhập
  // ======================================
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setIsLoading(true); // Start loading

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

      localStorage.setItem("token", data.token);
      localStorage.setItem("email", data.email);
      localStorage.setItem("roles", JSON.stringify(data.roles));

      setMessage("Đăng nhập thành công! Đang chuyển hướng...");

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
    } finally {
      setIsLoading(false); // Stop loading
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
    setIsLoading(true); // Start loading

    try {
      const response = await fetch("http://localhost:8080/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        // Check if errorData.error exists, if not, use a generic message
        throw new Error(errorData.error || "Không thể gửi email đặt lại.");
      }

      setMessage("Đã gửi liên kết đặt lại mật khẩu đến Email của bạn!");
      // *** IMPORTANT CHANGE HERE ***
      // We no longer set setShowForgot(false) immediately.
      // The user stays on the "Forgot Password" view to see the success message.
      // They can then click "Quay lại Đăng nhập" if they wish.
      setToken(""); // Ensure no old token state interferes
      // resetFormState(true); // Keep email, clear old messages/errors if any
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false); // Stop loading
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
    setIsLoading(true); // Start loading

    try {
      const response = await fetch("http://localhost:8080/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.error || "Mã token không hợp lệ hoặc đã hết hạn."
        );
      }

      setMessage(
        "Đặt lại mật khẩu thành công! Đang quay về trang đăng nhập..."
      );
      setTimeout(() => {
        resetFormState(false);
        setShowForgot(false);
        setToken("");
        navigate("/login", { replace: true });
      }, 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false); // Stop loading
    }
  };

  // ======================================
  // 🔹 Giao diện
  // ======================================
  return (
    <div className="modern-split-container">
      <div className="form-pane">
        {/* Luôn hiển thị error/message ở đây, trên tất cả các form */}
        {error && <p className="error-text">{error}</p>}
        {message && <p className="success-text">{message}</p>}

        {/* ========== FORM LOGIN ========== */}
        {!showForgot ? ( // Nếu showForgot là false, hiển thị form Đăng nhập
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

              <button
                type="submit"
                className="modern-action-btn"
                disabled={isLoading}
              >
                {isLoading ? "Đang đăng nhập..." : "Đăng nhập"}
              </button>
            </form>

            <div className="form-footer-links">
              <p>
                Chưa có tài khoản?{" "}
                <span
                  className="modern-link"
                  onClick={() => {
                    resetFormState(false);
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
                    setShowForgot(true);
                    setToken("");
                    resetFormState(true);
                    // Clear messages/errors from previous attempts
                    setError("");
                    setMessage("");
                  }}
                >
                  Quên mật khẩu?
                </span>
              </p>
            </div>
          </>
        ) : token ? ( // Nếu showForgot là true VÀ có token, hiển thị form Đặt lại mật khẩu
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

              <button
                type="submit"
                className="modern-action-btn"
                disabled={isLoading}
              >
                {isLoading ? "Đang đặt lại..." : "Đặt lại mật khẩu"}
              </button>
            </form>
            <div className="form-footer-links">
              <span
                className="modern-link"
                onClick={() => {
                  setShowForgot(false);
                  setToken("");
                  resetFormState(true);
                  navigate("/login");
                }}
              >
                Quay lại Đăng nhập
              </span>
            </div>
          </>
        ) : (
          // Nếu showForgot là true VÀ không có token, hiển thị form Quên mật khẩu (nhập email)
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

              <button
                type="submit"
                className="modern-action-btn"
                disabled={isLoading}
              >
                {isLoading ? "Đang gửi..." : "Gửi liên kết đặt lại"}
              </button>
            </form>
            <div className="form-footer-links">
              <span
                className="modern-link"
                onClick={() => {
                  setShowForgot(false);
                  setToken("");
                  resetFormState(true);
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
