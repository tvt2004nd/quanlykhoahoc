// src/api/api.js
export const apiFetch = async (url, options = {}) => {
  const token = localStorage.getItem("token"); // token lưu sau khi login

  const response = await fetch(`http://localhost:8080${url}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}), // thêm dòng này!
      ...options.headers,
    },
    credentials: "include", // cho phép cookie/cors nếu cần
  });

  if (!response.ok) {
    console.error("❌ API Fetch Error:", response.status);
    throw new Error(`HTTP Error: ${response.status}`);
  }

  return response.json();
};
