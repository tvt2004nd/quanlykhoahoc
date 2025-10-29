// utils/api.js

export const apiFetch = async (url, options = {}) => {
  const token = localStorage.getItem("token");

  // Create a Headers object to ensure control over Content-Type
  const headers = new Headers();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  // Merge any custom headers provided in options, allowing them to override
  // For...of loop for Headers is robust.
  if (options.headers) {
    for (const [key, value] of Object.entries(options.headers)) {
      headers.set(key, value);
    }
  }

  let requestBody = options.body;
  const method = options.method ? options.method.toUpperCase() : "GET"; // Default to GET if not specified

  // Handle FormData separately
  if (requestBody instanceof FormData) {
    // Content-Type for FormData is automatically set by fetch, do not set it manually
    // if you want correct boundary string.
    // However, if your backend specifically needs 'multipart/form-data', ensure it's not set here.
    // For now, let fetch handle it.
  }
  // Handle JSON bodies
  else if (
    typeof requestBody === "object" &&
    requestBody !== null &&
    (method === "POST" || method === "PUT" || method === "PATCH") // Include PATCH if you use it
  ) {
    // For @RequestBody, we must send JSON. Set Content-Type explicitly to prevent charset.
    headers.set("Content-Type", "application/json");
    requestBody = JSON.stringify(requestBody);
  }
  // Handle URLSearchParams for form-urlencoded (for @RequestParam in body)
  else if (requestBody instanceof URLSearchParams) {
    headers.set("Content-Type", "application/x-www-form-urlencoded");
    // fetch can directly take URLSearchParams as body
  }
  // Handle string bodies (e.g., if JSON.stringify was done outside, or plain text)
  else if (
    typeof requestBody === "string" &&
    (method === "POST" || method === "PUT" || method === "PATCH")
  ) {
    // If it's a string, and Content-Type isn't already set (e.g., manually JSON.stringify'd outside)
    if (!headers.has("Content-Type") && !headers.has("content-type")) {
      headers.set("Content-Type", "application/json"); // Assume JSON if string body and no type
    }
  }
  // For methods like PUT with @RequestParam that send data in URL only, the body might be null.
  // Ensure Content-Type is NOT 'application/json' in such cases.
  if (requestBody === null || requestBody === undefined) {
    headers.delete("Content-Type"); // Remove Content-Type if there's no body
  }

  const response = await fetch(`http://localhost:8080${url}`, {
    ...options, // Spread original options first to allow method, etc.
    method: method, // Use normalized method
    headers: headers, // Use the constructed Headers object
    body: requestBody, // Use the prepared body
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
