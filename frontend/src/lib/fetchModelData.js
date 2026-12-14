// Các hàm gọi API của backend.
// Dùng đường dẫn tương đối ("/user/list"): lúc chạy dev, React (cổng 3000) tự chuyển tiếp (proxy)
// request sang backend (cổng 8081) nhờ dòng "proxy" trong frontend/package.json.
// Nhờ vậy chạy trên GitHub Codespaces cũng được, không cần ghi "http://localhost:8081".

// Header chứa token: "Authorization: Bearer <token>" (token lưu trong localStorage lúc login)
function authHeader() {
  const token = localStorage.getItem("token");
  if (!token) return {};
  return { Authorization: "Bearer " + token };
}

// Nếu server báo lỗi (400, 401, 500...) thì ném lỗi chứa câu báo lỗi server gửi về
async function checkResponse(response) {
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed with status ${response.status}`);
  }
  return response.json();
}

// GET: lấy dữ liệu (giống fetchModel ở Lab 2, chỉ thêm token)
async function fetchModel(url) {
  const response = await fetch(url, { headers: authHeader() });
  return checkResponse(response);
}

// POST gửi JSON: login, logout, đăng ký, thêm comment
export async function postModel(url, data) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeader() },
    body: JSON.stringify(data),
  });
  return checkResponse(response);
}

// POST gửi file (upload ảnh). Body là FormData nên KHÔNG tự đặt Content-Type:
// trình duyệt tự đặt "multipart/form-data" cho mình.
export async function uploadFile(url, formData) {
  const response = await fetch(url, {
    method: "POST",
    headers: authHeader(),
    body: formData,
  });
  return checkResponse(response);
}

export default fetchModel;
