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
  // và đặt Content-Type nếu chưa có
  if (
    !isFormData &&
    typeof options.body === "object" &&
    options.body !== null
  ) {
    if (!headers["Content-Type"] && !headers["content-type"]) {
      // Đảm bảo không ghi đè nếu đã có
      headers["Content-Type"] = "application/json";
    }
    // Chuyển đổi body thành JSON string NẾU nó là một object và Content-Type là JSON
    // Điều này để tránh `fetch` tự động stringify và thêm `charset`
    // HOẶC nếu bạn muốn nó luôn là JSON khi không phải FormData
    options.body = JSON.stringify(options.body);
  } else if (!isFormData && typeof options.body === "string") {
    // Nếu body đã là chuỗi (có thể đã được JSON.stringify từ bên ngoài)
    // thì đảm bảo Content-Type là JSON nếu nó chưa được đặt.
    if (!headers["Content-Type"] && !headers["content-type"]) {
      headers["Content-Type"] = "application/json";
    }
  }

  const response = await fetch(`http://localhost:8080${url}`, {
    ...options,
    headers: headers, // Sử dụng headers đã được xây dựng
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
    // Thêm log chi tiết hơn về phản hồi lỗi
    const errorBody = await response.text();
    console.error("❌ API Fetch Error Body:", errorBody);

    throw new Error(`An unexpected error occurred: ${errorMsg}`); // Thêm thông báo chung
  }

  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    return response.json();
  } else {
    // Trả về một đối tượng rỗng thay vì chuỗi rỗng để đảm bảo tính nhất quán
    // và dễ dàng xử lý ở phía client.
    return {};
  }
};
