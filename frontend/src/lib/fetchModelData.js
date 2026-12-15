function authHeader() {
  const token = localStorage.getItem("token");
  if (!token) return {};
  return { Authorization: "Bearer " + token };
}

async function checkResponse(response) {
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed with status ${response.status}`);
  }
  return response.json();
}

async function fetchModel(url) {
  const response = await fetch(url, { headers: authHeader() });
  return checkResponse(response);
}

export async function postModel(url, data) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeader() },
    body: JSON.stringify(data),
  });
  return checkResponse(response);
}

export async function uploadFile(url, formData) {
  const response = await fetch(url, {
    method: "POST",
    headers: authHeader(),
    body: formData,
  });
  return checkResponse(response);
}

export default fetchModel;
