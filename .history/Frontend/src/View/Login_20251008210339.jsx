import { useState } from "react";
import { useNavigate } from "react-router-dom";

const navigate = useNavigate();
function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:8080/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      // Nếu backend trả HTML (vd: lỗi 404 hoặc 403), tránh parse JSON
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Server không trả về JSON (kiểm tra URL hoặc CORS).");
      }

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Sai email hoặc mật khẩu!");
      }

      // ✅ Lưu token
      localStorage.setItem("token", data.token);
      localStorage.setItem("email", data.email);

      alert("✅ Login thành công!");
      window.location.href = "/admin/dashboard"; // chuyển trang admin
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleLogin}
      style={{
        maxWidth: 300,
        margin: "100px auto",
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        padding: "20px",
        border: "1px solid #ccc",
        borderRadius: "10px",
      }}
    >
      <h2 style={{ textAlign: "center" }}>Login</h2>

      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />

      <button
        type="submit"
        disabled={loading}
        style={{
          background: "#0078d4",
          color: "white",
          padding: "10px",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
        }}
      >
        {loading ? "Đang đăng nhập..." : "Login"}
      </button>

      {error && <p style={{ color: "red", textAlign: "center" }}>{error}</p>}
    </form>
  );
}

export default LoginForm;
