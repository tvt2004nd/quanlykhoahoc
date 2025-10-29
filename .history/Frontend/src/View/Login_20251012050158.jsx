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
  const [email, setEmail] = useState(localStorage.getItem("email") || "");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showForgot, setShowForgot] = useState(false); // Điều khiển hiển thị form quên mật khẩu (nhập email)
  const [token, setToken] = useState(""); // Điều khiển hiển thị form đặt lại mật khẩu (nhập pass mới)
  const [resetSuccess, setResetSuccess] = useState(false); // Trạng thái báo đặt lại mật khẩu thành công
  const [checkMailNoti, setCheckMailNoti] = useState(false); // Trạng thái hiện thông báo kiểm tra email
  const [isLoading, setIsLoading] = useState(false); // Trạng thái loading cho các button

  // Reset form fields and notifications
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
    setIsLoading(false); // Reset loading state
  };

  // Khi có token trên url hoặc token bị xóa khỏi URL
  useEffect(() => {
    const urlToken = searchParams.get("token");
    if (urlToken) {
      setToken(urlToken);
      setShowForgot(false); // Đảm bảo không ở form "Quên mật khẩu" nữa
      resetFormState(false); // RESET TOÀN BỘ FIELD, bao gồm cả email và các thông báo cũ
      // Thêm thông báo mặc định cho form reset, sẽ bị ghi đè nếu có lỗi/thành công từ API
      setMessage("Vui lòng đặt lại mật khẩu mới của bạn.");
      setError(""); // Đảm bảo không có lỗi cũ
    } else {
      setToken(""); // Xóa token nếu không còn trên URL
      // Nếu không có token và không đang trong quá trình báo "check mail",
      // thì có thể reset về trạng thái ban đầu của login form.
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]); // Chỉ phụ thuộc vào searchParams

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
      setIsLoading(false);
    }
  };

  // Gửi yêu cầu quên mật khẩu
  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setCheckMailNoti(false); // Đảm bảo reset trạng thái này
    if (!email) {
      setError("Vui lòng nhập Email để đặt lại mật khẩu.");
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
        throw new Error(data.error || "Không thể gửi email đặt lại.");
      }
      setCheckMailNoti(true); // Hiển thị thông báo yêu cầu check mail
      setMessage(
        data.message ||
          "Đã gửi liên kết đặt lại mật khẩu đến Email của bạn! Vui lòng kiểm tra hòm thư để tiếp tục."
      );
      // Giữ thông báo hiển thị một lúc, sau đó tự động quay về form đăng nhập
      setTimeout(() => {
        setShowForgot(false); // Quay về form đăng nhập
        resetFormState(true); // Giữ email đã nhập, reset các thông báo khác
      }, 5000); // Ẩn sau 5 giây
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Đặt lại mật khẩu
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setResetSuccess(false); // Reset trạng thái này

    if (!newPassword || !confirmPassword) {
      setError("Vui lòng nhập đầy đủ Mật khẩu mới và Xác nhận.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp.");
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
        throw new Error(data.error || "Mã token không hợp lệ hoặc đã hết hạn.");
      }
      setResetSuccess(true); // Báo đặt lại thành công
      setMessage(
        data.message ||
          "Đặt lại mật khẩu thành công! Bạn sẽ được chuyển hướng về trang đăng nhập."
      ); // Thông báo rõ ràng hơn
      // Sau khi đổi pass thành công: Sau 2s về login, reset form và xóa token
      setTimeout(() => {
        resetFormState(false); // Reset tất cả, kể cả email
        setShowForgot(false);
        setToken("");
        navigate("/login", { replace: true }); // Chuyển hướng để làm sạch URL (xóa token khỏi URL)
      }, 2500); // Tăng thời gian chờ lên 2.5 giây để người dùng kịp đọc
    } catch (err) {
      setError(err.message);
      setResetSuccess(false); // Đảm bảo resetSuccess là false nếu có lỗi
    } finally {
      setIsLoading(false);
    }
  };

  // Giao diện
  return (
    <div className="modern-split-container">
      <div className="form-pane">
        {/* Thông báo lỗi/thành công (luôn hiển thị trên cùng) */}
        {error && <p className="error-text">{error}</p>}
        {message && <p className="success-text">{message}</p>}

        {/* Thông báo yêu cầu check mail sau khi gửi quên mật khẩu */}
        {checkMailNoti &&
          !token && ( // Chỉ hiện khi chưa có token và đang ở trạng thái báo check mail
            <div className="check-mail-noti">
              <p>
                Vui lòng kiểm tra email của bạn để nhận liên kết đặt lại mật
                khẩu.
                <br />
                Nếu không thấy, hãy kiểm tra cả thư mục Spam/Junk.
              </p>
            </div>
          )}

        {/* FORM ĐẶT LẠI MẬT KHẨU khi có token trên URL */}
        {token ? (
          <>
            <h2 className="form-title">Đặt lại mật khẩu</h2>
            {/* ẨN form đặt lại mật khẩu nếu đã đặt lại thành công */}
            {!resetSuccess ? (
              <form onSubmit={handleResetPassword} className="modern-auth-form">
                <div className="input-group">
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Mật khẩu mới"
                    required
                    className="modern-input-field"
                    autoComplete="off" // <-- TẮT TỰ ĐỘNG ĐIỀN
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
                    autoComplete="off" // <-- TẮT TỰ ĐỘNG ĐIỀN
                  />
                </div>
                <button
                  type="submit"
                  className="modern-action-btn"
                  disabled={isLoading}
                >
                  {isLoading ? "Đang đổi..." : "Đổi mật khẩu"}
                </button>
              </form>
            ) : null}{" "}
            {/* Nếu resetSuccess là true, form sẽ ẩn và chỉ hiện message */}
            {/* Nút quay lại đăng nhập, chỉ hiện khi chưa reset thành công */}
            {!resetSuccess && (
              <div className="form-footer-links">
                <span
                  className="modern-link"
                  onClick={() => {
                    resetFormState(false); // Reset hoàn toàn khi quay về login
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
          // FORM QUÊN MẬT KHẨU (nhập email)
          <>
            <h2 className="form-title">Quên mật khẩu</h2>
            {/* Form nhập email chỉ hiện khi chưa có thông báo check mail thành công */}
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
                    autoComplete="off" // <-- TẮT TỰ ĐỘNG ĐIỀN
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
            )}

            <div className="form-footer-links">
              <span
                className="modern-link"
                onClick={() => {
                  setShowForgot(false);
                  setToken("");
                  resetFormState(true); // Giữ email, nhưng xóa các thông báo lỗi/thành công
                }}
              >
                Quay lại Đăng nhập
              </span>
            </div>
          </>
        ) : (
          // FORM ĐĂNG NHẬP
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
                  autoComplete="off" // <-- TẮT TỰ ĐỘNG ĐIỀN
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
                  autoComplete="off" // <-- TẮT TỰ ĐỘNG ĐIỀN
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
                    setShowForgot(true); // Hiển thị form quên mật khẩu
                    setToken(""); // Đảm bảo không có token cũ
                    resetFormState(true); // Giữ email nếu có, xóa các thông báo/lỗi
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
