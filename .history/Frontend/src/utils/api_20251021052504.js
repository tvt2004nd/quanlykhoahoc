// utils/api.js
export const apiFetch = async (url, options = {}) => {
  const token = localStorage.getItem("token");
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  // Prepare the body and Content-Type header
  let requestBody = options.body;
  if (
    !isFormData &&
    typeof options.body === "object" &&
    options.body !== null
  ) {
    // If it's an object and not FormData, assume JSON
    if (!headers["Content-Type"] && !headers["content-type"]) {
      // ONLY set Content-Type to 'application/json' if not already set,
      // and do NOT add charset=UTF-8 here.
      headers["Content-Type"] = "application/json";
    }
    requestBody = JSON.stringify(options.body);
  } else if (!isFormData && typeof options.body === "string") {
    // If body is already a string, assume it's JSON if no Content-Type is set.
    if (!headers["Content-Type"] && !headers["content-type"]) {
      headers["Content-Type"] = "application/json";
    }
  }
  // For other cases (e.g., raw string not meant as JSON, FormData),
  // Content-Type might be handled by browser or not needed.

  const response = await fetch(`http://localhost:8080${url}`, {
    ...options,
    headers: headers,
    body: requestBody, // Use the prepared requestBody
    credentials: "include",
  });

  if (!response.ok) {
    let errorMsg = `HTTP Error: ${response.status}`;
    let errorBody = "No response body"; // Default error body

    // Try to parse error response as JSON first, then as text
    try {
      const data = await response.clone().json(); // Use clone to allow re-reading the body
      if (data.message) {
        errorMsg = data.message;
      } else if (typeof data === "string") {
        // Sometimes non-JSON errors might still return text
        errorMsg = data;
      }
      errorBody = JSON.stringify(data, null, 2);
    } catch (jsonParseError) {
      // 'jsonParseError' is caught here, no need to use it directly
      try {
        errorBody = await response.clone().text(); // Fallback to text if JSON fails
        errorMsg = errorBody; // Use text as error message if JSON failed
      } catch (innerError) {
        // Renamed from textParseError to innerError to avoid unused variable
        errorBody = "Could not parse error response body.";
        errorMsg = `HTTP Error: ${response.status} - ${errorBody}`;
      }
    }

    console.error("❌ API Fetch Error:", errorMsg);
    console.error("❌ API Fetch Error Body:", errorBody);

    throw new Error(
      `An unexpected error occurred: ${errorMsg}. Details: ${errorBody}`
    );
  }

  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    return response.json();
  } else {
    // For non-JSON responses, or if the server sends an empty 204 No Content
    // status without a body, return an empty object for consistency.
    // If response.status is 204, response.json() would throw an error.
    if (
      response.status === 204 ||
      response.headers.get("content-length") === "0"
    ) {
      return {};
    }
    // If it's not JSON but has content, return it as text or an empty object.
    // Given your backend "Thành công" messages, it's often a string.
    try {
      return await response.text();
    } catch (innerError) {
      // Renamed from 'e' to 'innerError' to avoid unused variable
      return {}; // Fallback if text read also fails for some reason
    }
  }
};
