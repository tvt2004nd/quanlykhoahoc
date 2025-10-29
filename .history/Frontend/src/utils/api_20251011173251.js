// src/api/api.js

const API_BASE_URL = "http://localhost:8080";

// Hàm gọi API có sẵn token
export async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem("token");

  const headers = {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
      credentials: "include",
    });

    // Kiểm tra lỗi xác thực
    if (response.status === 401 || response.status === 403) {
      console.warn("Unauthorized — Redirecting to login");
      localStorage.removeItem("token");
      window.location.href = "/login";
      return;
    }

    // Nếu response không có body (VD: DELETE), không cần parse JSON
    const text = await response.text();
    if (!text) return {};

    // Parse JSON trả về
    return JSON.parse(text);
  } catch (error) {
    console.error("API Fetch Error:", error);
    throw error;
  }
}
