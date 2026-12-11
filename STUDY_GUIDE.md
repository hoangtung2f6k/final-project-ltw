# Học project để vấn đáp

Mục tiêu không phải đọc thuộc từng file. Mục tiêu là lần theo một yêu cầu từ nút trên màn hình đến nơi dữ liệu được lưu, rồi giải thích đường đi đó bằng lời của mình.

## 1. Bản đồ toàn project

```text
Browser
  React: form, state, route
     │ HTTP request (JSON hoặc multipart/form-data)
     ▼
  Express: route → validation → auth middleware
     │ Mongoose query
     ▼
  MongoDB Atlas

Server trả JSON/status code ──► React cập nhật state ──► Browser vẽ lại
```

| Từ | Giải thích dễ nhớ |
|---|---|
| **API** | Những đường dẫn và quy tắc để frontend yêu cầu backend làm việc. |
| **HTTP** | Quy tắc gửi request và nhận response giữa browser với server. |
| **JSON** | Dạng văn bản để gửi object/dữ liệu thông thường. |
| **REST** | Cách đặt API theo tài nguyên và hành động, ví dụ `GET /user/123`. |
| **CRUD** | Create, Read, Update, Delete: tạo, đọc, sửa, xóa dữ liệu. |
| **JWT** | JSON Web Token: chuỗi có chữ ký server để frontend chứng minh đã đăng nhập. |
| **Bearer token** | Cách gửi JWT trong header `Authorization: Bearer ...`. |
| **Hash / bcrypt** | Biến mật khẩu thành chuỗi khó đảo ngược để không lưu mật khẩu đọc được. |
| **Middleware** | Hàm Express chạy giữa request và route, thường kiểm tra đăng nhập. |
| **Schema** | Quy tắc hình dạng dữ liệu MongoDB, được viết bằng Mongoose. |
| **Mongoose model** | Bộ hàm dùng schema để tìm và lưu document trong MongoDB. |
| **ObjectId** | ID duy nhất MongoDB tạo cho mỗi document. |
| **Multipart / FormData** | Cách gửi file nhị phân cùng form fields; không phải JSON. |

## 2. Luồng đăng nhập

Đọc các file theo đúng thứ tự:

1. `frontend/src/components/LoginRegister.jsx` — người dùng nhập `login_name`, `password`, bấm Login.
2. `frontend/src/context/AuthContext.jsx` — `login()` gửi `POST /admin/login` bằng `apiRequest`.
3. `frontend/src/lib/api.js` — tạo HTTP request, đặt `Content-Type: application/json`, chuyển object thành JSON.
4. `backend/routes/AdminRouter.js` — tìm user theo `login_name`, lấy password hash, dùng `bcrypt.compare` để so mật khẩu.
5. Nếu khớp, backend ký JWT bằng `jwt.sign`, trả token và các trường công khai của user.
6. React lưu token và user trong `localStorage`; `RequireAuth.jsx` cho phép xem route riêng tư.
7. `frontend/src/lib/api.js` đính kèm token vào API call tiếp theo.
8. `backend/middleware/auth.js` kiểm tra chữ ký và hạn token, tìm user, rồi đặt user vào `request.currentUser`.

### Câu hỏi vấn đáp thường gặp

**Hỏi: Vì sao không gửi password ở mọi request?**

Đăng nhập một lần để server kiểm tra password. Sau đó client gửi token có hạn dùng; middleware kiểm tra token ở từng API route được bảo vệ.

**Hỏi: Vì sao server vẫn phải kiểm tra đăng nhập khi frontend đã có `RequireAuth`?**

Frontend chỉ chặn giao diện. Người dùng có thể gọi API trực tiếp bằng công cụ khác, nên server phải tự xác thực mọi request cần bảo vệ.

**Hỏi: JWT có chứa password không?**

Không. JWT chỉ chứa `userId` và metadata ký/xác thực. Password được băm bằng bcrypt và không trả về cho client.

**Hỏi: 401 khác 403 thế nào?**

401 nghĩa là chưa có thông tin đăng nhập hợp lệ. 403 nghĩa là đã đăng nhập nhưng không có quyền. Project này chủ yếu dùng 401 vì chưa có phân quyền vai trò.

### Tự gõ lại middleware từ trí nhớ

```js
const token = request.headers.authorization?.replace("Bearer ", "");
if (!token) return response.status(401).json({ message: "Please log in." });

const payload = jwt.verify(token, process.env.JWT_SECRET);
request.currentUser = await User.findById(payload.userId);
if (!request.currentUser) return response.status(401).end();
next();
```

Đây là bản ghi nhớ ý tưởng. Trong source code có `try/catch` để token hỏng hoặc database lỗi được xử lý đúng.

## 3. Luồng đăng ký

1. `LoginRegister.jsx` lấy 8 trường: `login_name`, `password`, xác nhận mật khẩu, tên, họ, nơi ở, nghề nghiệp, mô tả.
2. Frontend so sánh hai password; nếu khác thì không gửi request.
3. `POST /user` gửi JSON. API đăng ký được phép gọi khi chưa đăng nhập.
4. `backend/routes/UserRouter.js` kiểm tra các trường bắt buộc, kiểm tra trùng `login_name`, băm mật khẩu bằng bcrypt rồi tạo user.
5. Response chỉ trả thông tin hồ sơ; không bao giờ trả password hash.
6. Frontend hiện thông báo và xóa các ô đăng ký.

**Phân biệt hai lần kiểm tra:** frontend giúp người dùng biết lỗi sớm; backend là nơi bắt buộc phải kiểm tra vì client có thể bị bỏ qua hoặc giả mạo.

## 4. Luồng thêm bình luận

1. `frontend/src/components/UserPhotos/index.jsx` — mỗi ảnh có ô nhập bình luận.
2. Khi Submit, code gửi `POST /commentsOfPhoto/:photo_id` với JSON `{ "comment": "..." }`.
3. `backend/index.js` đặt `authenticateToken` trước `CommentRouter`, nên chỉ user đăng nhập mới đến được handler.
4. `CommentRouter.js` kiểm tra text rỗng và photo ID, tìm photo, rồi thêm comment với `request.currentUser._id` và thời gian hiện tại.
5. Backend trả comment mới cùng tên người viết.
6. Frontend thêm response vào state bằng `setComments(current => [...current, addedComment])`. React vẽ comment mới ngay, không cần tải lại trang.

### Vì sao user ID lấy từ token thay vì body?

Nếu nhận user ID từ body, người dùng có thể giả làm một tài khoản khác. Middleware lấy người dùng từ token đã ký nên server biết ai đang gửi request.

## 5. Luồng tải ảnh

1. `UploadPhoto.jsx` nhận một file từ `<input type="file">`.
2. Tạo `FormData` và thêm file với tên field `uploadedphoto`.
3. Gửi `POST /photos/new`. Trình duyệt tự đặt `Content-Type: multipart/form-data` cùng boundary; không tự đặt header JSON.
4. `PhotoRouter.js` dùng Multer đọc file, từ chối request không có file hoặc file không phải ảnh.
5. Server tạo tên duy nhất, chuyển file vào `backend/images/`, rồi tạo Photo document có `file_name`, thời gian và `request.currentUser._id`.
6. Frontend chuyển đến trang ảnh của user. Component gọi lại API, nhận photo mới và hiển thị.

**JSON và file khác nhau:** JSON hợp với text/object; file ảnh là dữ liệu nhị phân nên dùng FormData.

## 6. Lần theo cấu trúc server

```text
backend/index.js
  ├─ cấu hình Express, CORS, JSON, static images
  ├─ gắn AdminRouter và UserRouter
  ├─ gắn authenticateToken trước các route ảnh/comment riêng tư
  └─ kết nối MongoDB trước khi mở cổng

backend/routes/
  ├─ AdminRouter.js     login, logout, me
  ├─ UserRouter.js      register, list, profile
  ├─ PhotoRouter.js     list photos, list user comments, upload
  └─ CommentRouter.js   add comment

backend/middleware/auth.js   đọc và kiểm tra JWT
backend/db/                  schema, model, connect, seed data
```

Khi thầy hỏi một endpoint, trả lời theo thứ tự: **method + URL → middleware → validation → database action → status/JSON response**.

## 7. Cách thêm một chức năng khi vấn đáp

Ví dụ thầy yêu cầu “đếm số lượt thích ảnh”:

1. Hỏi rõ dữ liệu cần lưu ở đâu và ai được thay đổi.
2. Thêm field vào schema hoặc chọn cấu trúc dữ liệu phù hợp.
3. Thêm API route có auth, validation, status code.
4. Thêm hàm gọi API ở frontend.
5. Thêm nút và state ở component ảnh.
6. Cập nhật UI từ response để người dùng thấy kết quả.
7. Thử luồng hợp lệ, chưa đăng nhập, ID sai, dữ liệu rỗng.

Không bắt đầu bằng cách chèn một nút vào UI rồi bỏ quên server/database.

## 8. Bài tập vấn đáp tự luyện

Hãy trả lời thành tiếng, không nhìn tài liệu:

1. Vẽ đường đi của request `POST /commentsOfPhoto/:photo_id`.
2. Vì sao `authenticateToken` đặt trước router ảnh?
3. Vì sao mật khẩu trong MongoDB là hash, còn JWT được gửi cho client?
4. Vì sao đăng ký được gọi khi chưa đăng nhập nhưng `/user/list` cần token?
5. Vì sao upload ảnh dùng `FormData`, không stringify thành JSON?
6. Nếu API trả 400 khi đăng ký, UI hiển thị lỗi ở đâu?
7. Nếu ảnh upload được nhưng trang không hiện ảnh, kiểm tra `file_name`, đường dẫn `/images`, static middleware và state ở đâu?
8. Thêm chức năng xóa bình luận cần sửa những tầng nào?

### Bài tập code ngắn

- Thêm giới hạn kích thước upload 5 MB và hiện lỗi dễ hiểu.
- Từ chối comment chỉ gồm khoảng trắng ở cả frontend và backend.
- Hiển thị trạng thái “Loading…” và lỗi khi tải danh sách user.
- Thêm nút refresh user list sau khi đăng ký/đăng nhập.

## 9. Lịch học đề xuất

| Buổi | Việc cần làm |
|---|---|
| 1 | Vẽ sơ đồ app và giải thích các file; hiểu `App.js`, Router, `RequireAuth`. |
| 2 | Tự gõ login flow; giải thích `useState`, Context, `async/await`, JWT. |
| 3 | Tự gõ registration; giải thích validate frontend/backend và bcrypt. |
| 4 | Tự gõ comment flow; đọc lại schema Photo và embedded comments. |
| 5 | Tự gõ upload flow; phân biệt JSON/FormData và static images. |
| 6 | Tập các lỗi 400/401/404/500, sửa lỗi từ thông báo terminal/Network. |
| 7 | Bốc ngẫu nhiên một chức năng nhỏ và sửa đủ frontend + backend. |
| 8 | Trình bày demo 5 phút rồi trả lời câu hỏi mà không nhìn code trước. |

Mỗi buổi: đọc luồng, đóng tài liệu, gõ lại phần chính, rồi so sánh với source. Nếu chỉ đọc code thì chưa đủ để vấn đáp.

## 10. Cài đặt khi dùng Codespaces

- `DB_URL` và `JWT_SECRET` phải được thêm vào **Codespaces Secrets**. Không commit `.env`.
- Chỉ chạy `npm run load-data` trên database học tập mới. Script xóa collections hiện tại rồi nạp bộ ảnh/user mẫu.
- Sample account được seed bởi loader: login name dạng `firstname.lastname`, password `photo123`.
- Chạy `npm run dev`, mở forwarded port 3000. React dev proxy chuyển `/user`, `/admin`, `/photos`, `/images` sang API port 8081.
