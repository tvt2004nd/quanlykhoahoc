// src/utils/api.js
export const apiFetch = async (url, options = {}) => {
  const token = localStorage.getItem("token");

  const defaultHeaders = {
    "Content-Type": "application/json",
  };

  const headers = {
    ...defaultHeaders,
    ...options.headers,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const res = await fetch(url, {
    ...options,
    headers,
  });

  // Nếu bị 403 → tự chuyển hướng về login
  if (res.status === 403 || res.status === 401) {
    console.warn("Token hết hạn hoặc không hợp lệ → quay lại login");
    localStorage.removeItem("token");
    window.location.href = "/login";
    return res;
  }

  return res;
};
