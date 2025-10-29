// utils/api.js
export const apiFetch = async (url, options = {}) => {
  const token = localStorage.getItem("token");
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    // Initially merge custom headers
    ...options.headers,
  };

  // If body is an object and not FormData, assume JSON
  // and force Content-Type to 'application/json'
  if (
    !isFormData &&
    typeof options.body === "object" &&
    options.body !== null &&
    (options.method === "POST" ||
      options.method === "PUT" ||
      options.method === undefined) // Include undefined for default POST
  ) {
    // Explicitly set Content-Type to application/json, overriding any existing one
    // and preventing the browser/fetch from adding charset=UTF-8.
    headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(options.body);
  } else if (
    typeof options.body === "string" &&
    (options.method === "POST" ||
      options.method === "PUT" ||
      options.method === undefined)
  ) {
    // If body is already a string (e.g., manually JSON.stringify'd outside)
    // and it's a POST/PUT, also ensure Content-Type is set explicitly without charset.
    if (!headers["Content-Type"] && !headers["content-type"]) {
      headers["Content-Type"] = "application/json";
    }
  }

  const response = await fetch(`http://localhost:8080${url}`, {
    ...options,
    headers: headers, // Use the built headers
    credentials: "include",
  });

  if (!response.ok) {
    let errorMsg = `HTTP Error: ${response.status}`;
    let errorBody = "";
    try {
      errorBody = await response.text();
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        // Attempt to parse if it's explicitly JSON
        const data = JSON.parse(errorBody);
        if (data.message) errorMsg = data.message;
        else if (data.error) errorMsg = data.error;
      } else {
        // Fallback to raw text if not JSON or parsing fails
        errorMsg = errorBody || errorMsg;
      }
    } catch (parseError) {
      errorMsg = errorBody || errorMsg;
      console.warn("Could not parse error response as JSON:", parseError);
    }

    console.error("❌ API Fetch Error:", errorMsg);
    console.error("❌ API Fetch Error Body:", errorBody);

    // The backend error message is already descriptive, so just pass it through
    throw new Error(errorMsg); // Throw the specific error message from the backend
  }

  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    return response.json();
  } else {
    // For non-JSON success responses (e.g., 200 OK with empty body or plain text success message)
    // read the text and return it if it's not empty, otherwise return an empty object.
    const responseText = await response.text();
    return responseText ? responseText : {};
  }
};
