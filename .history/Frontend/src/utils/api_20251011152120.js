// src/utils/api.js
const API_BASE = "http://localhost:8080";

export const apiFetch = async (url, options = {}) => {
  const token = localStorage.getItem("token");

  // 🔧 Nếu URL không bắt đầu bằng http → tự động thêm API_BASE
  const fullUrl = url.startsWith("http") ? url : `${API_BASE}${url}`;

  // 🔧 Gộp header mặc định + token
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  try {
    const response = await fetch(fullUrl, {
      ...options,
      headers,
    });

    // Nếu token sai hoặc hết hạn → logout
    if (response.status === 401 || response.status === 403) {
      console.warn("⚠️ Token hết hạn hoặc không hợp lệ → logout");
      localStorage.removeItem("token");
      window.location.href = "/login";
      return response;
    }

    return response;
  } catch (error) {
    console.error("❌ Lỗi khi gọi API:", error);
    throw error;
  }
};
