export const apiFetch = async (url, options = {}) => {
  const token = localStorage.getItem("token"); // Lấy token sau khi login
  const isFormData = options.body instanceof FormData;

  const response = await fetch(`http://localhost:8080${url}`, {
    ...options,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    credentials: "include",
  });

  if (!response.ok) {
    let errorMsg = `HTTP Error: ${response.status}`;
    try {
      const data = await response.json();
      if (data.message) errorMsg = data.message;
    } catch {
      // ignore parse error
    }
    console.error("❌ API Fetch Error:", errorMsg);
    throw new Error(errorMsg);
  }

  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    return response.json();
  } else {
    return {};
  }
};
