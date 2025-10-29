// utils/api.js
export const apiFetch = async (url, options = {}) => {
  const token = localStorage.getItem("token");
  const isFormData = options.body instanceof FormData;

  // Xây dựng headers
  const headers = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers, // headers tùy chỉnh từ options sẽ ghi đè
  };

  // Nếu body là object và không phải FormData, giả định là JSON
  // Chúng ta sẽ để fetch tự động stringify, nhưng vẫn chỉ định Content-Type
  // để cố gắng tránh charset=UTF-8
  if (
    !isFormData &&
    typeof options.body === "object" &&
    options.body !== null
  ) {
    if (!headers["Content-Type"] && !headers["content-type"]) {
      headers["Content-Type"] = "application/json"; // Đặt Content-Type rõ ràng
    }
  }
  // Nếu body đã là chuỗi (có thể đã được JSON.stringify từ bên ngoài)
  // thì đảm bảo Content-Type là JSON nếu nó chưa được đặt.
  // Điều này xử lý các trường hợp bạn chủ động stringify body
  else if (!isFormData && typeof options.body === "string") {
    if (!headers["Content-Type"] && !headers["content-type"]) {
      headers["Content-Type"] = "application/json";
    }
  }

  // Debugging: In ra headers cuối cùng được gửi
  console.log("🚀 API Fetching:", url, "with options:", {
    method: options.method,
    headers: headers,
    body: options.body, // In ra body gốc (object hoặc string)
  });

  const response = await fetch(`http://localhost:8080${url}`, {
    ...options,
    headers: headers, // Sử dụng headers đã được xây dựng
    credentials: "include",
  });

  if (!response.ok) {
    let errorMsg = `HTTP Error: ${response.status}`;
    let errorData = null;
    let errorBodyText = null;

    try {
      // Cố gắng đọc dưới dạng JSON trước
      const responseClone = response.clone(); // Clone response để đọc body nhiều lần nếu cần
      errorData = await response.json();
      if (errorData.message) errorMsg = errorData.message;
    } catch (jsonParseError) {
      // Nếu không phải JSON, thử đọc dưới dạng văn bản
      try {
        errorBodyText = await response.text();
        // Nếu có text body, dùng nó làm message nếu không có message từ JSON
        if (!errorData && errorBodyText) {
          errorMsg = errorBodyText;
        }
      } catch (textParseError) {
        console.warn(
          "Could not read error response body as text:",
          textParseError
        );
      }
      console.warn("Could not parse error response as JSON:", jsonParseError);
    }

    console.error("❌ API Fetch Error:", errorMsg);
    if (errorData) {
      console.error("❌ API Fetch Error Data (JSON):", errorData);
    }
    if (errorBodyText) {
      console.error("❌ API Fetch Error Body (Text):", errorBodyText);
    }

    // Ném lỗi với thông báo chi tiết hơn
    throw new Error(`Server error: ${response.status} - ${errorMsg}`);
  }

  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    return response.json();
  } else {
    // Trả về một đối tượng rỗng cho các phản hồi không phải JSON thành công
    return {};
  }
};
