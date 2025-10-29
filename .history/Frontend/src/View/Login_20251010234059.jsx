import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams, useLocation } from "react-router-dom";
import "./Login.css"; // Import file CSS đã chỉnh sửa

// Component Chào mừng (bên phải)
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
  const [showForgot, setShowForgot] = useState(false);
  const [token, setToken] = useState("");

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
    setShowForgot(false); // Đảm bảo trạng thái mặc định là login
    setToken(""); // Xóa token
  };

  // ======================================
  // 1️⃣ Logic khởi tạo và reset khi URL thay đổi hoặc token xuất hiện
  // ======================================
  useEffect(() => {
    const t = searchParams.get("token");

    if (t) {
      // Nếu có token trong URL, chuyển sang giao diện đặt lại mật khẩu
      setToken(t);
      setShowForgot(true);
      // Reset các trường khác nhưng giữ lại email nếu có
      resetFormState(true);
      setMessage("Vui lòng đặt lại mật khẩu của bạn."); // Thông báo cho người dùng
    } else if (location.pathname === "/login" && showForgot) {
      // Nếu đang ở trang login và trước đó là trạng thái quên mật khẩu,
      // mà không có token, thì reset về trạng thái login bình thường.
      // Điều này xử lý trường hợp người dùng quay lại trang login từ forgot password mà không có token.
      resetFormState();
    }
    // else if (location.pathname === "/register") {
    //   // Trường hợp chuyển sang trang đăng ký, reset toàn bộ form login
    //   // Tuy nhiên, việc này sẽ được xử lý bởi componentWillUnmount hoặc tương tự nếu bạn muốn reset ngay khi component unmount
    // }

    // Cleanup function: Xử lý khi component unmount hoặc khi dependency thay đổi
    // Để reset form khi rời khỏi trang /login (ví dụ, sang /register)
    return () => {
      if (location.pathname !== "/login" && location.pathname !== "/register") {
        // Chỉ reset hoàn toàn nếu rời khỏi trang login/register
        resetFormState(false);
      }
    };
  }, [searchParams, location.pathname, showForgot]); // showForgot cũng là dependency quan trọng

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
      localStorage.setItem("roles", JSON.stringify(data.roles));

      setMessage("Đăng nhập thành công! Đang chuyển hướng...");

      // Chuyển trang tương ứng với role
      setTimeout(() => {
        console.log("Login response:", data);
        console.log("Roles:", data.roles);
        console.log("Token:", data.token);
        const roles = data.roles.map((r) => r.authority);
        if (roles.includes("ROLE_ADMIN")) {
          navigate("/admin/dashboard", { replace: true });
        } else if (roles.includes("ROLE_TEACHER")) {
          navigate("/teacher", { replace: true });
        } else {
          navigate("/student", { replace: true });
        }
      }, 800);
    } catch (err) {
      setPassword(""); // Xóa mật khẩu khi đăng nhập thất bại
      setError(err.message);
    }
  };

  // ======================================
  // 3️⃣ Quên mật khẩu
  // ======================================
  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!email) return setError("Vui lòng nhập Email để đặt lại mật khẩu.");

    try {
      const response = await fetch("http://localhost:8080/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Không thể gửi email đặt lại.");
      }

      setMessage("Đã gửi liên kết đặt lại mật khẩu đến Email của bạn!");
    } catch (err) {
      setError(err.message);
    }
  };

  // ======================================
  // 4️⃣ Đặt lại mật khẩu
  // ======================================
  const handleResetPassword = async (e) => {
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
          errorData.message || "Mã token không hợp lệ hoặc hết hạn."
        );
      }

      setMessage(
        "Đặt lại mật khẩu thành công! Đang quay về trang đăng nhập..."
      );
      setTimeout(() => {
        resetFormState(true); // Giữ email đã nhập nếu có
        navigate("/login"); // Điều hướng về trang đăng nhập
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
        {!showForgot ? ( // Hiển thị form Đăng nhập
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
                    // Không cần reset ở đây vì useEffect sẽ xử lý khi location thay đổi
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
                    resetFormState(true); // Giữ email khi chuyển sang quên mật khẩu
                  }}
                >
                  Quên mật khẩu?
                </span>
              </p>
            </div>
          </>
        ) : token ? ( // Hiển thị form Đặt lại mật khẩu (khi có token)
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
                  setShowForgot(false);
                  resetFormState(true); // Giữ email nếu có
                }}
              >
                Quay lại Đăng nhập
              </span>
            </div>
          </>
        ) : (
          // Hiển thị form Quên mật khẩu (khi không có token và showForgot = true)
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
                  setShowForgot(false);
                  resetFormState(true); // Giữ email nếu có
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
