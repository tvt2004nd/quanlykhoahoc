// utils/api.js
export const apiFetch = async (url, options = {}) => {
  const token = localStorage.getItem("token");
  const isFormData = options.body instanceof FormData;

  let headers = new Headers({
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    // Initially merge custom headers
    ...options.headers,
  });

  let requestBody = options.body;

  // If body is an object and not FormData, assume JSON
  if (
    !isFormData &&
    typeof options.body === "object" &&
    options.body !== null &&
    (options.method === "POST" ||
      options.method === "PUT" ||
      options.method === undefined) // Include undefined for default POST
  ) {
    // Explicitly set Content-Type to application/json BEFORE stringifying,
    // to ensure it's in the Headers object for the fetch request.
    headers.set("Content-Type", "application/json");
    requestBody = JSON.stringify(options.body);
  } else if (
    typeof options.body === "string" &&
    (options.method === "POST" ||
      options.method === "PUT" ||
      options.method === undefined)
  ) {
    // If body is already a string (e.g., manually JSON.stringify'd outside)
    // and it's a POST/PUT, also ensure Content-Type is set explicitly.
    if (!headers.has("Content-Type") && !headers.has("content-type")) {
      headers.set("Content-Type", "application/json");
    }
  } else if (options.body === null && options.method === "PUT") {
    // For PUT requests with null body (e.g., when sending query params only)
    // Ensure Content-Type is not set to JSON if no body is intended.
    // If backend expects no Content-Type for this, then explicitly delete it.
    // However, if your backend expects form data for these @RequestParams,
    // then no Content-Type is fine.
    headers.delete("Content-Type");
  }

  const response = await fetch(`http://localhost:8080${url}`, {
    ...options,
    headers: headers, // Use the Headers object
    body: requestBody, // Use the potentially stringified body
    credentials: "include",
  });

  if (!response.ok) {
    let errorMsg = `HTTP Error: ${response.status}`;
    let errorBody = "";
    try {
      errorBody = await response.text();
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        const data = JSON.parse(errorBody);
        if (data.message) errorMsg = data.message;
        else if (data.error) errorMsg = data.error;
      } else {
        errorMsg = errorBody || errorMsg;
      }
    } catch (parseError) {
      errorMsg = errorBody || errorMsg;
      console.warn("Could not parse error response as JSON:", parseError);
    }

    console.error("❌ API Fetch Error:", errorMsg);
    console.error("❌ API Fetch Error Body:", errorBody);

    throw new Error(errorMsg);
  }

  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    return response.json();
  } else {
    const responseText = await response.text();
    return responseText ? responseText : {};
  }
};
