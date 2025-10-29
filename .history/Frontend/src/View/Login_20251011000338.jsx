import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams, useLocation } from "react-router-dom";
import "./Login.css"; // Import file CSS đã chỉnh sửa

// Component Chào mừng (bên phải)
// This component now uses the image defined in Login.css via `welcome-section` class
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

  // ======= STATE =======
  const [email, setEmail] = useState(localStorage.getItem("email") || "");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showForgot, setShowForgot] = useState(false); // Controls between login/forgot password form
  const [token, setToken] = useState(""); // Stores reset token from URL

  // ======= RESET FORM HELPER =======
  // Thêm một tham số để quyết định có nên giữ lại email hay không
  const resetFormState = (keepEmail = false) => {
    if (!keepEmail) {
      setEmail("");
      localStorage.removeItem("email"); // Xóa email khỏi localStorage nếu không giữ lại
    }
    setPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setError(""); // Xóa lỗi
    setMessage(""); // Xóa thông báo
    // setShowForgot(false); // Do not reset showForgot here as it's often set by external logic or user click
    setToken(""); // Xóa token
  };

  // ======================================
  // 1️⃣ Logic khởi tạo và reset khi URL thay đổi hoặc token xuất hiện
  //    This useEffect handles deep linking for password reset and general form state management.
  // ======================================
  useEffect(() => {
    const t = searchParams.get("token");

    if (t) {
      // If a token is present in the URL, switch to reset password view
      setToken(t);
      setShowForgot(true); // Always show forgot/reset form if token is present
      setMessage("Vui lòng đặt lại mật khẩu của bạn.");
      // Keep email if it was already entered, useful if user was halfway through a process
      // But for a fresh reset via link, email might be part of the token
    } else {
      // No token in URL
      if (location.pathname === "/login") {
        // If we are on /login and there's no token
        // Ensure that if user navigated away from a reset form back to login, it shows login
        if (showForgot) {
          setShowForgot(false); // Reset to login view
          // Only clear password fields, keep email if previously entered for login
          setPassword("");
          setNewPassword("");
          setConfirmPassword("");
          setError("");
          setMessage("");
        }
      }
    }

    // Cleanup function: Reset state when component unmounts or navigates away significantly
    return () => {
      // This ensures a clean state if the user navigates completely away from Login/Register path
      // For instance, if they go to /admin/dashboard directly or close the tab
      if (
        !location.pathname.startsWith("/login") &&
        !location.pathname.startsWith("/register")
      ) {
        resetFormState(false); // Full reset, including email
        setShowForgot(false); // Ensure forgot state is also reset
      }
    };
  }, [searchParams, location.pathname]); // Dependencies: searchParams (for token), location.pathname (for route changes)

  // ======================================
  // 2️⃣ Xử lý đăng nhập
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

      // Lưu thông tin đăng nhập
      localStorage.setItem("token", data.token);
      localStorage.setItem("email", data.email);
      localStorage.setItem("roles", JSON.stringify(data.roles)); // Store roles as stringified JSON

      setMessage("Đăng nhập thành công! Đang chuyển hướng...");

      // Chuyển trang tương ứng với role
      setTimeout(() => {
        console.log("Login response:", data);
        const roles = data.roles.map((r) => r.authority); // Ensure roles are correctly extracted

        if (roles.includes("ROLE_ADMIN")) {
          navigate("/admin/dashboard", { replace: true });
        } else if (roles.includes("ROLE_TEACHER")) {
          navigate("/teacher", { replace: true });
        } else {
          // Default to student if no specific role or student role
          navigate("/student", { replace: true });
        }
      }, 800);
    } catch (err) {
      setPassword(""); // Xóa mật khẩu khi đăng nhập thất bại
      setError(err.message);
    }
  };

  // ======================================
  // 3️⃣ Quên mật khẩu (gửi email yêu cầu đặt lại)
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
        throw new Error(
          errorData.message ||
            "Không thể gửi email đặt lại. Vui lòng thử lại sau."
        );
      }

      setMessage(
        "Đã gửi liên kết đặt lại mật khẩu đến Email của bạn! Vui lòng kiểm tra hộp thư."
      );
    } catch (err) {
      setError(err.message);
    }
  };

  // ======================================
  // 4️⃣ Đặt lại mật khẩu (khi người dùng click link trong email)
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
        throw new Error(
          errorData.message ||
            "Mã token không hợp lệ hoặc hết hạn. Vui lòng yêu cầu đặt lại mật khẩu mới."
        );
      }

      setMessage(
        "Đặt lại mật khẩu thành công! Đang quay về trang đăng nhập..."
      );
      setTimeout(() => {
        // After successful reset, clear all form data and navigate to login
        resetFormState(false); // Reset email too, as it's a new login session
        setShowForgot(false); // Switch back to login form
        navigate("/login", { replace: true }); // Use replace to prevent back navigation to reset form
      }, 1500);
    } catch (err) {
      setError(err.message);
    }
  };

  // ======================================
  // Render giao diện
  // ======================================
  return (
    <div className="modern-split-container">
      <div className="form-pane">
        {/* Render Login Form */}
        {!showForgot && !token ? (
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
                  onClick={() => {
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
                    setShowForgot(true); // Switch to "Forgot Password" view
                    resetFormState(true); // Keep email, but clear other fields
                  }}
                >
                  Quên mật khẩu?
                </span>
              </p>
            </div>
          </>
        ) : // Render Reset Password Form (when 'token' is present in URL)
        token ? (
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
                onClick={() => {
                  setShowForgot(false); // Go back to login form (or regular forgot password form if no token)
                  resetFormState(true); // Keep email
                  navigate("/login", { replace: true }); // Clear token from URL
                }}
              >
                Quay lại Đăng nhập
              </span>
            </div>
          </>
        ) : (
          // Render Forgot Password Form (when showForgot is true but no token)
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
                onClick={() => {
                  setShowForgot(false); // Go back to login form
                  resetFormState(true); // Keep email for login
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
