import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import "./Login.css";

// Thành phần chào mừng bên phải
const WelcomeBackSection = () => (
  <div className="welcome-section">
    <h2 className="welcome-text">Chào mừng trở lại!</h2>
    <p className="welcome-subtext">Chúng tôi rất vui khi thấy bạn quay lại.</p>
  </div>
);

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // State
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showForgot, setShowForgot] = useState(false);
  const [token, setToken] = useState("");
  const [resetSuccess, setResetSuccess] = useState(false);
  const [checkMailNoti, setCheckMailNoti] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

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
    setResetSuccess(false);
    setCheckMailNoti(false);
    setIsLoading(false);
  };

  useEffect(() => {
    resetFormState(false);
  }, []);

  // Khi có token trong URL → form đặt lại mật khẩu
  useEffect(() => {
    const urlToken = searchParams.get("token");
    if (urlToken) {
      setToken(urlToken);
      setShowForgot(false);
      resetFormState(false);
      setMessage("Vui lòng đặt lại mật khẩu mới của bạn.");
      setError("");
    } else {
      setToken("");
    }
  }, [searchParams]);

  // Đăng nhập
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setIsLoading(true);

    try {
      const response = await fetch("http://localhost:8080/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Sai email hoặc mật khẩu. Vui lòng thử lại."
        );
      }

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
      setError(
        err.message || "Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin."
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Quên mật khẩu
  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setCheckMailNoti(false);

    if (!email) {
      setError("Vui lòng nhập địa chỉ Email để đặt lại mật khẩu.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("http://localhost:8080/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          data.error ||
            "Không thể gửi email đặt lại mật khẩu. Vui lòng thử lại."
        );
      }

      setCheckMailNoti(true);
      setMessage(
        data.message ||
          "Liên kết đặt lại mật khẩu đã được gửi đến Email của bạn. Vui lòng kiểm tra hộp thư (và thư rác nếu không thấy)."
      );
      setTimeout(() => {
        setShowForgot(false);
        resetFormState(true);
      }, 5000);
    } catch (err) {
      setError(err.message || "Có lỗi xảy ra khi gửi email đặt lại mật khẩu.");
    } finally {
      setIsLoading(false);
    }
  };

  // Đặt lại mật khẩu
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setResetSuccess(false);

    if (!newPassword || !confirmPassword) {
      setError("Vui lòng nhập đầy đủ Mật khẩu mới và Xác nhận mật khẩu.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp. Vui lòng nhập lại.");
      return;
    }
    if (newPassword.length < 6) {
      setError("Mật khẩu phải có ít nhất 6 ký tự.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("http://localhost:8080/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          data.error || "Mã xác thực không hợp lệ hoặc đã hết hạn."
        );
      }

      setResetSuccess(true);
      setMessage(
        data.message ||
          "Đặt lại mật khẩu thành công! Bạn sẽ được chuyển về trang đăng nhập trong giây lát."
      );

      setTimeout(() => {
        resetFormState(false);
        setShowForgot(false);
        setToken("");
        navigate("/login", { replace: true });
      }, 2500);
    } catch (err) {
      setError(err.message || "Không thể đặt lại mật khẩu. Vui lòng thử lại.");
      setResetSuccess(false);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="modern-split-container">
      <div className="form-pane">
        {error && <p className="error-text">{error}</p>}
        {message && <p className="success-text">{message}</p>}

        {/* Form đặt lại mật khẩu */}
        {token ? (
          <>
            <h2 className="form-title">Đặt lại mật khẩu</h2>
            {!resetSuccess && (
              <form
                onSubmit={handleResetPassword}
                className="modern-auth-form"
                autoComplete="new-password"
              >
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
                  {isLoading ? "Đang xử lý..." : "Xác nhận đổi mật khẩu"}
                </button>
              </form>
            )}
            {!resetSuccess && (
              <div className="form-footer-links">
                <span
                  className="modern-link"
                  onClick={() => {
                    resetFormState(false);
                    setShowForgot(false);
                    setToken("");
                    navigate("/login", { replace: true });
                  }}
                >
                  Quay lại Đăng nhập
                </span>
              </div>
            )}
          </>
        ) : showForgot ? (
          // Form quên mật khẩu
          <>
            <h2 className="form-title">Quên mật khẩu</h2>
            {!checkMailNoti && (
              <form
                onSubmit={handleForgotPassword}
                className="modern-auth-form"
              >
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
                  {isLoading
                    ? "Đang gửi liên kết..."
                    : "Gửi liên kết đặt lại mật khẩu"}
                </button>
              </form>
            )}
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
        ) : (
          // Form đăng nhập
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
                  }}
                >
                  Quên mật khẩu?
                </span>
              </p>
            </div>
          </>
        )}
      </div>
      <WelcomeBackSection />
    </div>
  );
}
