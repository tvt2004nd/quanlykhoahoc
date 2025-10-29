const API_BASE = "http://localhost:8080";

export const apiFetch = async (url, options = {}) => {
  const token = localStorage.getItem("token");

  const headers = {
    ...(options.headers || {}),
    ...(token && { Authorization: `Bearer ${token.trim()}` }), // thêm trim() để tránh khoảng trắng
  };

  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers,
  });

  if (response.status === 401 || response.status === 403) {
    console.warn("Token hết hạn hoặc không hợp lệ → logout");
    localStorage.removeItem("token");
    window.location.href = "/login";
  }

  return response;
};
