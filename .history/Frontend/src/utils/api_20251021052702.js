// utils/api.js
export const apiFetch = async (url, options = {}) => {
  const token = localStorage.getItem("token");
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers, // Custom headers from options will override
  };

  // If body is an object and not FormData, assume JSON
  // and set Content-Type if not already present
  if (
    !isFormData &&
    typeof options.body === "object" &&
    options.body !== null
  ) {
    if (!headers["Content-Type"] && !headers["content-type"]) {
      headers["Content-Type"] = "application/json";
    }
    options.body = JSON.stringify(options.body);
  }
  // No need for the `else if (typeof options.body === "string")` block here
  // because if the consumer has already stringified the body, they should
  // also be responsible for setting the Content-Type, or it falls through
  // to the `if (typeof options.body === "object")` block if it's an object.

  const response = await fetch(`http://localhost:8080${url}`, {
    ...options,
    headers: headers, // Use the built headers
    credentials: "include",
  });

  if (!response.ok) {
    let errorMsg = `HTTP Error: ${response.status}`;
    let errorBody = "";
    try {
      // Read body as text first to avoid 'body stream already read' issue
      errorBody = await response.text();
      // Try parsing as JSON if Content-Type suggests it
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        const data = JSON.parse(errorBody);
        if (data.message) errorMsg = data.message;
        else if (data.error) errorMsg = data.error; // Check for common error fields
      } else {
        errorMsg = errorBody || errorMsg; // Fallback to raw text if not JSON
      }
    } catch (parseError) {
      // If parsing fails, use the raw text as the message
      errorMsg = errorBody || errorMsg;
      console.warn("Could not parse error response as JSON:", parseError);
    }

    console.error("❌ API Fetch Error:", errorMsg);
    console.error("❌ API Fetch Error Body:", errorBody); // Log the raw body

    throw new Error(`An unexpected error occurred: ${errorMsg}`);
  }

  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    return response.json();
  } else {
    // Return an empty object for non-JSON responses to maintain consistency
    return {};
  }
};
