// utils/api.js
export const apiFetch = async (url, options = {}) => {
  const token = localStorage.getItem("token");
  const isFormData = options.body instanceof FormData;

  let requestBody = options.body;
  const headers = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  // If not FormData and a body is provided, and we expect JSON, stringify it
  if (
    !isFormData &&
    requestBody &&
    typeof requestBody === "object" &&
    headers["Content-Type"] === "application/json"
  ) {
    requestBody = JSON.stringify(requestBody);
  } else if (!isFormData && !headers["Content-Type"]) {
    // Default to JSON if not FormData and no Content-Type specified
    // And if the body is an object, stringify it
    if (requestBody && typeof requestBody === "object") {
      requestBody = JSON.stringify(requestBody);
      headers["Content-Type"] = "application/json";
    }
  }

  const response = await fetch(`http://localhost:8080${url}`, {
    ...options,
    headers: {
      // Set Content-Type here based on if it's FormData or if it was explicitly set/defaulted to JSON
      ...(isFormData ? {} : { "Content-Type": "application/json" }), // THIS LINE needs to be dynamic based on requestBody
      ...headers, // Merge in other headers, including Authorization
    },
    body: requestBody, // Use the potentially stringified body
    credentials: "include",
  });

  if (!response.ok) {
    let errorMsg = `HTTP Error: ${response.status}`;
    try {
      const data = await response.json();
      if (data.message) errorMsg = data.message;
      // Backend might return "Tạo bình luận thất bại: Lỗi chi tiết..." for 400
      else if (typeof data === "string") errorMsg = data;
    } catch (e) {
      // If response is not JSON, try to get plain text
      try {
        const text = await response.text();
        if (text) errorMsg = text;
      } catch (err) {
        // ignore further errors
      }
    }
    console.error("❌ API Fetch Error:", errorMsg);
    throw new Error(errorMsg);
  }

  const contentType = response.headers.get("content-type");
  // Check for 204 No Content, which doesn't have a body
  if (
    response.status === 204 ||
    response.headers.get("Content-Length") === "0"
  ) {
    return null;
  }

  if (contentType && contentType.includes("application/json")) {
    return response.json();
  } else {
    // If backend returns a plain string success message, return it
    return response.text();
  }
};
