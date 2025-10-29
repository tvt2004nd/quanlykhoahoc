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

  // showForgot:
  //    - false: Hiển thị form Đăng nhập
  //    - true: Hiển thị phần liên quan đến Quên/Đặt lại mật khẩu (form nhập email hoặc form nhập pass mới)
  const [showForgot, setShowForgot] = useState(false);

  // token: Lưu token từ URL khi người dùng click vào link reset mật khẩu
  const [token, setToken] = useState("");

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
      // Trường hợp 1: Có token trong URL (người dùng vừa click link reset từ email)
      setToken(urlToken);
      setShowForgot(true); // Chắc chắn hiển thị form đặt lại mật khẩu
      resetFormState(true); // Reset input fields (trừ email), đảm bảo sạch các trường mật khẩu cũ
      setMessage("Vui lòng đặt lại mật khẩu của bạn.");
    } else {
      // Trường hợp 2: Không có token trong URL
      // Nếu đang ở trạng thái 'quên mật khẩu' (showForgot=true)
      // VÀ KHÔNG phải là đang đợi email reset (message không chứa "Đã gửi liên kết...")
      // Thì reset về form đăng nhập
      if (showForgot && !message.includes("Đã gửi liên kết đặt lại mật khẩu")) {
        setShowForgot(false);
        setToken(""); // Xóa token cũ nếu có
        // resetFormState(true); // Giữ email, nhưng xóa các trường mật khẩu
      }
      // Nếu không có token và đang ở trang login, đảm bảo các trường được reset đúng
      if (location.pathname === "/login" && !urlToken) {
        // Không cần reset email nếu người dùng đã nhập trước đó và muốn giữ lại
        // Hoặc nếu đang ở form đăng nhập bình thường
        // resetFormState(false); // Có thể reset hoàn toàn nếu muốn form đăng nhập trống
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
  }, [searchParams, location.pathname, showForgot, message]); // Thêm message vào dependency array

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
        // Backend trả về lỗi qua trường 'message' cho login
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
        // Backend trả về lỗi qua trường 'error' cho forgot password
        throw new Error(errorData.error || "Không thể gửi email đặt lại.");
      }

      setMessage("Đã gửi liên kết đặt lại mật khẩu đến Email của bạn!");
      // Sau khi gửi thành công, chuyển về form Đăng nhập
      // Nhưng giữ lại email đã nhập và hiển thị thông báo thành công.
      setShowForgot(false); // Chuyển về trạng thái form đăng nhập
      setToken(""); // Đảm bảo không có token nào đang active
      // Không gọi resetFormState ở đây để giữ email và hiển thị message.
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
        // Backend trả về lỗi qua trường 'error' cho reset password
        throw new Error(
          errorData.error || "Mã token không hợp lệ hoặc đã hết hạn."
        );
      }

      setMessage(
        "Đặt lại mật khẩu thành công! Đang quay về trang đăng nhập..."
      );
      setTimeout(() => {
        resetFormState(false); // Reset tất cả các trường input, bao gồm cả email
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
                    resetFormState(false); // Reset hoàn toàn khi chuyển sang đăng ký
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
                    // Khi click quên mật khẩu, kích hoạt chế độ showForgot
                    setShowForgot(true);
                    setToken(""); // Đảm bảo không có token cũ nào hoạt động
                    resetFormState(true); // Reset các trường mật khẩu cũ, giữ lại email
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
                  navigate("/login"); // Chuyển hướng để làm sạch URL (xóa token khỏi URL)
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

              <button type="submit" className="modern-action-btn">
                Gửi liên kết đặt lại
              </button>
            </form>
            <div className="form-footer-links">
              <span
                className="modern-link"
                onClick={() => {
                  setShowForgot(false); // Quay về form Đăng nhập
                  setToken(""); // Đảm bảo không có token nào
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
