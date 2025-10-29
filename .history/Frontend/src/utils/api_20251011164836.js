const API_BASE = "http://localhost:8080";

export const apiFetch = async (url, options = {}) => {
  const token = localStorage.getItem("token");

  // ⚙️ Nếu có token thì thêm Authorization
  const headers = {
    ...(options.headers || {}),
    ...(token && { Authorization: `Bearer ${token.trim()}` }),
  };

  // ⚙️ Nếu body không phải FormData → thêm Content-Type
  if (options.body && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers,
  });

  if (response.status === 401 || response.status === 403) {
    console.warn("❌ Token hết hạn hoặc không hợp lệ → logout");
    localStorage.removeItem("token");
    // window.location.href = "/login";
    return Promise.reject("Unauthorized");
  }

  return response;
};
