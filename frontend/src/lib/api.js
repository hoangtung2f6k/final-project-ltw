// One place for HTTP requests. It adds the JWT to protected API calls.
export const BASE_URL = process.env.REACT_APP_API_BASE_URL || "";
const TOKEN_KEY = "photoSharingToken";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function saveSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem("photoSharingUser", JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem("photoSharingUser");
}

export async function apiRequest(url, options = {}) {
  const { body, headers: extraHeaders = {}, ...rest } = options;
  const headers = { ...extraHeaders };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let requestBody = body;
  if (body !== undefined && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    requestBody = JSON.stringify(body);
  }

  const response = await fetch(`${BASE_URL}${url}`, {
    ...rest,
    headers,
    body: requestBody,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }
  return data;
}

export default function fetchModel(url) {
  return apiRequest(url);
}
