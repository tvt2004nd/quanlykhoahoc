const API_BASE = "http://localhost:8080";

export const apiFetch = async (url, options = {}) => {
  const token = localStorage.getItem("token");

  // Gộp header
  const headers = {
    ...(options.headers || {}),
    ...(token && { Authorization: `Bearer ${token}` }),
  };

  console.log("🔹 Gửi request:", API_BASE + url);
  console.log(
    "🔹 Token gửi đi:",
    token ? token.substring(0, 20) + "..." : "Không có token"
  );

  try {
    const response = await fetch(`${API_BASE}${url}`, {
      ...options,
      headers,
    });

    // Nếu lỗi xác thực
    if (response.status === 401 || response.status === 403) {
      console.warn("⚠️ Token hết hạn hoặc không hợp lệ → logout");
      localStorage.removeItem("token");
      localStorage.removeItem("email");
      localStorage.removeItem("roles");
      window.location.href = "/login";
      return Promise.reject(new Error("Token không hợp lệ"));
    }

    return response;
  } catch (err) {
    console.error("❌ Lỗi khi gọi API:", err);
    throw err;
  }
};
